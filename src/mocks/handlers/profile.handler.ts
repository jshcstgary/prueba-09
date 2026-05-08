import { http, HttpResponse } from "msw";
import { Profile, ProfileCreate, ProfileUpdate, ApiResponse } from "../../app/types";
import { profilesDb, optionsDb } from "../db";
import { environment } from "../../environments/environment";

const baseUrl = `${environment.baseUrl}${environment.urlPrefix}${environment.profilePath}`;

export const profileHandlers = [
	http.get(baseUrl, () => {
		const response: ApiResponse<Profile[]> = {
			status: "success",
			data: profilesDb
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.get(`${baseUrl}/:id`, ({ params }) => {
		const id = Number(params["id"]);

        const profile = profilesDb.find((p) => p.id === id);

		if (!profile) {
			const response: ApiResponse<Profile> = {
				status: "Error: Perfil no existe",
				data: null!
			};

			return HttpResponse.json(response, {
				status: 404
			});
		}

		const response: ApiResponse<Profile> = {
			status: "success",
			data: profile
		};

		return HttpResponse.json(response, {
			status: 200
		});
	}),

	http.post(baseUrl, async ({ request }) => {
		const body = (await request.json()) as ProfileCreate;

		const options = optionsDb.filter((o) => body.optionIds.includes(o.id));
		if (options.length !== body.optionIds.length) {
			const response: ApiResponse<Profile> = {
                status: "Error: Una de las opciones no existe",
                data: null!
            };

			return HttpResponse.json(response, { status: 404 });
		}

		if (profilesDb.some((p) => p.name === body.name)) {
			const response: ApiResponse<Profile> = {
                status: "Error: Perfil ya existe",
                data: null!
            };

			return HttpResponse.json(response, {
                status: 400
            });
		}

		const newProfile: Profile = {
			id: profilesDb.length ? Math.max(...profilesDb.map((p) => p.id)) + 1 : 1,
			name: body.name,
			description: body.description,
			createdAt: new Date(),
			updatedAt: new Date(),
			options
		};

		profilesDb.push(newProfile);

		const response: ApiResponse<Profile> = {
            status: "success",
            data: newProfile
        };

		return HttpResponse.json(response, {
            status: 201
        });
	}),

	http.put(`${baseUrl}/:id`, async ({ params, request }) => {
		const id = Number(params["id"]);
		const body = (await request.json()) as ProfileUpdate;
		const index = profilesDb.findIndex((p) => p.id === id);

		if (index === -1) {
			const response: ApiResponse<Profile> = {
                status: "Error: Perfil no existe",
                data: null!
            };

			return HttpResponse.json(response, {
                status: 404
            });
		}

		const options = optionsDb.filter((o) => body.optionIds.includes(o.id));
		if (options.length !== body.optionIds.length) {
			const response: ApiResponse<Profile> = {
                status: "Error: Una de las opciones no existe",
                data: null!
            };

			return HttpResponse.json(response, {
                status: 404
            });
		}

		if (profilesDb.some((p) => p.name === body.name && p.id !== id)) {
			const response: ApiResponse<Profile> = {
                status: "Error: Perfil ya existe",
                data: null!
            };

			return HttpResponse.json(response, {
                status: 400
            });
		}

		profilesDb[index] = { ...profilesDb[index], ...body, options, id, updatedAt: new Date() };

		const response: ApiResponse<Profile> = {
            status: "success",
            data: profilesDb[index]
        };

		return HttpResponse.json(response, {
            status: 200
        });
	}),

	http.delete(`${baseUrl}/:id`, ({ params }) => {
		const id = Number(params["id"]);
		const index = profilesDb.findIndex((p) => p.id === id);

		if (index === -1) {
			const response: ApiResponse<Profile> = {
                status: "Error: Perfil no existe",
                data: null!
            };

			return HttpResponse.json(response, {
                status: 404
            });
		}

		profilesDb.splice(index, 1);

		const response: ApiResponse<boolean> = {
            status: "success",
            data: true
        };

		return HttpResponse.json(response, {
            status: 200
        });
	})
];
