import { TestBed } from "@angular/core/testing";
import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import { provideHttpClient } from "@angular/common/http";
import { OptionService } from "./option.service";
import { environment } from "../../environments/environment";
import { optionsDb } from "../../mocks/db";
import { Option, OptionCreate, OptionUpdate, ApiResponse } from "../types";

describe("OptionService", () => {
	let service: OptionService;
	let httpMock: HttpTestingController;
	const baseUrl = `${environment.baseUrl}${environment.urlPrefix}${environment.optionPath}`;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting(), OptionService]
		});
		service = TestBed.inject(OptionService);
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it("should be created", () => {
		expect(service).toBeTruthy();
	});

	describe("getOptions", () => {
		it("should return an array of options (success)", () => {
			const mockResponse: ApiResponse<Option[]> = { status: "success", data: optionsDb };

			service.getOptions().subscribe((data) => {
				expect(data).toEqual(optionsDb);
				expect(data.length).toBe(5);
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse);
		});
	});

	describe("getOptionById", () => {
		it("should return a single option by id (success)", () => {
			const mockOption = optionsDb[0];
			const mockResponse: ApiResponse<Option> = { status: "success", data: mockOption };

			service.getOptionById(1).subscribe((data) => {
				expect(data).toEqual(mockOption);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse);
		});

		it("should handle 404 if option does not exist (failure)", () => {
			const mockResponse: ApiResponse<Option> = { status: "Error: Opción no existe", data: null! };

			service.getOptionById(99).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Opción no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("createOption", () => {
		it("should create a new option (success)", () => {
			const newOptionDto: OptionCreate = { name: "Nueva Opcion", path: "/new", icon: "new", moduleId: 1 };
			const createdOption: Option = { id: 6, name: "Nueva Opcion", path: "/new", icon: "new", module: optionsDb[0].module };
			const mockResponse: ApiResponse<Option> = { status: "success", data: createdOption };

			service.createOption(newOptionDto).subscribe((data) => {
				expect(data).toEqual(createdOption);
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			expect(req.request.body).toEqual(newOptionDto);
			req.flush(mockResponse, { status: 201, statusText: "Created" });
		});

		it("should handle 400 if option already exists (failure)", () => {
			const existingOptionDto: OptionCreate = { name: "Módulos", path: "/mod", icon: "mod", moduleId: 1 };
			const mockResponse: ApiResponse<Option> = { status: "Error: Opción ya existe", data: null! };

			service.createOption(existingOptionDto).subscribe({
				next: () => expect.fail("should have failed with the 400 error"),
				error: (error) => {
					expect(error.status).toBe(400);
					expect(error.error.status).toBe("Error: Opción ya existe");
				}
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			req.flush(mockResponse, { status: 400, statusText: "Bad Request" });
		});

		it("should handle 404 if related module does not exist (failure)", () => {
			const optionDto: OptionCreate = { name: "Valid", path: "/valid", icon: "valid", moduleId: 99 };
			const mockResponse: ApiResponse<Option> = { status: "Error: Módulo no existe", data: null! };

			service.createOption(optionDto).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Módulo no existe");
				}
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("updateOption", () => {
		it("should update an existing option (success)", () => {
			const updateDto = { name: "Módulos Updated", path: "/mod", icon: "mod", moduleId: 1 } as OptionUpdate;
			const updatedOption: Option = { id: 1, name: "Módulos Updated", path: "/mod", icon: "mod", module: optionsDb[0].module };
			const mockResponse: ApiResponse<Option> = { status: "success", data: updatedOption };

			service.updateOption(1, updateDto).subscribe((data) => {
				expect(data).toEqual(updatedOption);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("PUT");
			expect(req.request.body).toEqual(updateDto);
			req.flush(mockResponse);
		});

		it("should handle 400 if option name is taken by another (failure)", () => {
			const updateDto = { name: "Perfiles", path: "/mod", icon: "mod", moduleId: 1 } as OptionUpdate;
			const mockResponse: ApiResponse<Option> = { status: "Error: Opción ya existe", data: null! };

			service.updateOption(1, updateDto).subscribe({
				next: () => expect.fail("should have failed with the 400 error"),
				error: (error) => {
					expect(error.status).toBe(400);
					expect(error.error.status).toBe("Error: Opción ya existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("PUT");
			req.flush(mockResponse, { status: 400, statusText: "Bad Request" });
		});

		it("should handle 404 if option does not exist (failure)", () => {
			const updateDto = { name: "Fantasma", path: "/f", icon: "f", moduleId: 1 } as OptionUpdate;
			const mockResponse: ApiResponse<Option> = { status: "Error: Opción no existe", data: null! };

			service.updateOption(99, updateDto).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Opción no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("PUT");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("deleteOption", () => {
		it("should delete an option (success)", () => {
			const mockResponse: ApiResponse<boolean> = { status: "success", data: true };

			service.deleteOption(1).subscribe((data) => {
				expect(data).toBe(true);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("DELETE");
			req.flush(mockResponse);
		});

		it("should handle 404 if option does not exist (failure)", () => {
			const mockResponse: ApiResponse<boolean> = { status: "Error: Opción no existe", data: null! };

			service.deleteOption(99).subscribe({
				next: () => expect("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Opción no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("DELETE");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});
});
