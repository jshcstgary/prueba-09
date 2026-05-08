import { TestBed } from "@angular/core/testing";
import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import { provideHttpClient } from "@angular/common/http";
import { ModuleService } from "./module.service";
import { environment } from "../../environments/environment";
import { modulesDb } from "../../mocks/db";
import { Module, ModuleCreate, ModuleUpdate, ApiResponse } from "../types";

describe("ModuleService", () => {
	let service: ModuleService;
	let httpMock: HttpTestingController;
	const baseUrl = `${environment.baseUrl}${environment.urlPrefix}${environment.modulePath}`;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting(), ModuleService]
		});
		service = TestBed.inject(ModuleService);
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it("should be created", () => {
		expect(service).toBeTruthy();
	});

	describe("getModules", () => {
		it("should return an array of modules (success)", () => {
			const mockResponse: ApiResponse<Module[]> = { status: "success", data: modulesDb };

			service.getModules().subscribe((data) => {
				expect(data).toEqual(modulesDb);
				expect(data.length).toBe(3);
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse);
		});
	});

	describe("getModuleById", () => {
		it("should return a single module by id (success)", () => {
			const mockModule = modulesDb[0];
			const mockResponse: ApiResponse<Module> = { status: "success", data: mockModule };

			service.getModuleById(1).subscribe((data) => {
				expect(data).toEqual(mockModule);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse);
		});

		it("should handle 404 if module does not exist (failure)", () => {
			const mockResponse: ApiResponse<Module> = { status: "Error: Módulo no existe", data: null! };

			service.getModuleById(99).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Módulo no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("createModule", () => {
		it("should create a new module (success)", () => {
			const newModuleDto: ModuleCreate = { name: "Nuevo", description: "Nuevo modulo" };
			const createdModule: Module = { id: 4, name: "Nuevo", description: "Nuevo modulo", active: true };
			const mockResponse: ApiResponse<Module> = { status: "success", data: createdModule };

			service.createModule(newModuleDto).subscribe((data) => {
				expect(data).toEqual(createdModule);
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			expect(req.request.body).toEqual(newModuleDto);
			req.flush(mockResponse, { status: 201, statusText: "Created" });
		});

		it("should handle 400 if module already exists (failure)", () => {
			const existingModuleDto: ModuleCreate = { name: "Mantenedores", description: "Módulo repetido" };
			const mockResponse: ApiResponse<Module> = { status: "Error: Módulo ya existe", data: null! };

			service.createModule(existingModuleDto).subscribe({
				next: () => expect.fail("should have failed with the 400 error"),
				error: (error) => {
					expect(error.status).toBe(400);
					expect(error.error.status).toBe("Error: Módulo ya existe");
				}
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			req.flush(mockResponse, { status: 400, statusText: "Bad Request" });
		});
	});

	describe("updateModule", () => {
		it("should update an existing module (success)", () => {
			const updateDto = { name: "Mantenedores Actualizado", description: "Desc", active: false } as unknown as ModuleUpdate;
			const updatedModule: Module = { id: 1, name: "Mantenedores Actualizado", description: "Desc", active: false };
			const mockResponse: ApiResponse<Module> = { status: "success", data: updatedModule };

			service.updateModule(1, updateDto).subscribe((data) => {
				expect(data).toEqual(updatedModule);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("PUT");
			expect(req.request.body).toEqual(updateDto);
			req.flush(mockResponse);
		});

		it("should handle 400 if module name is taken by another (failure)", () => {
			const updateDto = { name: "Tickets", description: "Desc", active: true } as unknown as ModuleUpdate;
			const mockResponse: ApiResponse<Module> = { status: "Error: Módulo ya existe", data: null! };

			service.updateModule(1, updateDto).subscribe({
				next: () => expect.fail("should have failed with the 400 error"),
				error: (error) => {
					expect(error.status).toBe(400);
					expect(error.error.status).toBe("Error: Módulo ya existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("PUT");
			req.flush(mockResponse, { status: 400, statusText: "Bad Request" });
		});

		it("should handle 404 if module does not exist (failure)", () => {
			const updateDto = { name: "Fantasma", description: "Desc", active: true } as unknown as ModuleUpdate;
			const mockResponse: ApiResponse<Module> = { status: "Error: Módulo no existe", data: null! };

			service.updateModule(99, updateDto).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Módulo no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("PUT");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("deleteModule", () => {
		it("should delete a module (success)", () => {
			const mockResponse: ApiResponse<boolean> = { status: "success", data: true };

			service.deleteModule(1).subscribe((data) => {
				expect(data).toBe(true);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("DELETE");
			req.flush(mockResponse);
		});

		it("should handle 404 if module does not exist (failure)", () => {
			const mockResponse: ApiResponse<boolean> = { status: "Error: Módulo no existe", data: null! };

			service.deleteModule(99).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Módulo no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("DELETE");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});
});
