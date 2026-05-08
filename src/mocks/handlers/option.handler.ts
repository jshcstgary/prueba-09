import { http, HttpResponse } from "msw";
import { Option, OptionCreate, OptionUpdate, ApiResponse } from "../../app/types";
import { optionsDb, modulesDb } from "../db";
import { environment } from "../../environments/environment";

const baseUrl = `${environment.baseUrl}${environment.urlPrefix}${environment.optionPath}`;

export const optionHandlers = [
	http.get(baseUrl, () => {
		const response: ApiResponse<Option[]> = {
			status: "success",
			data: optionsDb
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.get(`${baseUrl}/:id`, ({ params }) => {
		const id = Number(params["id"]);

		const option = optionsDb.find((o) => o.id === id);

		if (!option) {
			const response: ApiResponse<Option> = {
				status: "Error: Opción no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		const response: ApiResponse<Option> = {
			status: "success",
			data: option
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.post(baseUrl, async ({ request }) => {
		const body = (await request.json()) as OptionCreate;

		const module = modulesDb.find((m) => m.id === body.moduleId);
		if (!module) {
			const response: ApiResponse<Option> = {
				status: "Error: Módulo no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		if (optionsDb.some((o) => o.name === body.name)) {
			const response: ApiResponse<Option> = {
				status: "Error: Opción ya existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 400
			});
		}

		const newOption: Option = {
			id: optionsDb.length ? Math.max(...optionsDb.map((o) => o.id)) + 1 : 1,
			name: body.name,
			path: body.path,
			icon: body.icon,
			module: module
		};

		optionsDb.push(newOption);

		const response: ApiResponse<Option> = {
			status: "success",
			data: newOption
		};

		return HttpResponse.json(response, {
			status: 201
		});
	}),

	http.put(`${baseUrl}/:id`, async ({ params, request }) => {
		const id = Number(params["id"]);
		const body = (await request.json()) as OptionUpdate;

		const index = optionsDb.findIndex((o) => o.id === id);

		if (index === -1) {
			const response: ApiResponse<Option> = {
				status: "Error: Opción no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		const module = modulesDb.find((m) => m.id === body.moduleId);
		if (!module) {
			const response: ApiResponse<Option> = {
				status: "Error: Módulo no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		if (optionsDb.some((o) => o.name === body.name && o.id !== id)) {
			const response: ApiResponse<Option> = {
				status: "Error: Opción ya existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 400
			});
		}

		optionsDb[index] = { ...optionsDb[index], ...body, module, id };

		const response: ApiResponse<Option> = {
			status: "success",
			data: optionsDb[index]
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.delete(`${baseUrl}/:id`, ({ params }) => {
		const id = Number(params["id"]);
		const index = optionsDb.findIndex((o) => o.id === id);

		if (index === -1) {
			const response: ApiResponse<Option> = {
				status: "Error: Opción no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		optionsDb.splice(index, 1);

		const response: ApiResponse<boolean> = {
			status: "success",
			data: true
		};

		return HttpResponse.json(response, {
			status: 200
		});
	})
];
