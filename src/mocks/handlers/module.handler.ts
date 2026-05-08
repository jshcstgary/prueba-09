import { http, HttpResponse } from "msw";
import { Module, ModuleCreate, ModuleUpdate, ApiResponse } from "../../app/types";
import { modulesDb } from "../db";
import { environment } from "../../environments/environment";

const baseUrl = `${environment.baseUrl}${environment.urlPrefix}${environment.modulePath}`;

export const moduleHandlers = [
	http.get(baseUrl, () => {
		const response: ApiResponse<Module[]> = {
			status: "success",
			data: modulesDb
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.get(`${baseUrl}/:id`, ({ params }) => {
		const id = Number(params["id"]);

		const module = modulesDb.find((m) => m.id === id);

		if (!module) {
			const response: ApiResponse<Module> = {
				status: "Error: Módulo no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		const response: ApiResponse<Module> = {
			status: "success",
			data: module
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.post(baseUrl, async ({ request }) => {
		const body = (await request.json()) as ModuleCreate;

		if (modulesDb.some((m) => m.name === body.name)) {
			const response: ApiResponse<Module> = {
				status: "Error: Módulo ya existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 400
			});
		}

		const newModule: Module = {
			id: modulesDb.length ? Math.max(...modulesDb.map((m) => m.id)) + 1 : 1,
			name: body.name,
			description: body.description,
			active: true
		};

		modulesDb.push(newModule);

		const response: ApiResponse<Module> = {
			status: "success",
			data: newModule
		};

		return HttpResponse.json(response, {
			status: 201
		});
	}),

	http.put(`${baseUrl}/:id`, async ({ params, request }) => {
		const id = Number(params["id"]);
		const body = (await request.json()) as ModuleUpdate;
		const index = modulesDb.findIndex((m) => m.id === id);

		if (index === -1) {
			const response: ApiResponse<Module> = {
				status: "Error: Módulo no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		if (modulesDb.some((m) => m.name === body.name && m.id !== id)) {
			const response: ApiResponse<Module> = {
				status: "Error: Módulo ya existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 400
			});
		}

		modulesDb[index] = { ...modulesDb[index], ...body, id };

		const response: ApiResponse<Module> = {
			status: "success",
			data: modulesDb[index]
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.delete(`${baseUrl}/:id`, ({ params }) => {
		const id = Number(params["id"]);
		const index = modulesDb.findIndex((m) => m.id === id);

		if (index === -1) {
			const response: ApiResponse<Module> = {
				status: "Error: Módulo no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		modulesDb.splice(index, 1);

		const response: ApiResponse<boolean> = {
			status: "success",
			data: true
		};

		return HttpResponse.json(response, {
			status: 200
		});
	})
];
