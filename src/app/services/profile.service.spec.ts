import { TestBed } from "@angular/core/testing";
import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import { provideHttpClient } from "@angular/common/http";
import { ProfileService } from "./profile.service";
import { environment } from "../../environments/environment";
import { profilesDb } from "../../mocks/db";
import { Profile, ProfileCreate, ProfileUpdate, ApiResponse } from "../types";

describe("ProfileService", () => {
	let service: ProfileService;
	let httpMock: HttpTestingController;
	const baseUrl = `${environment.baseUrl}${environment.urlPrefix}${environment.profilePath}`;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting(), ProfileService]
		});
		service = TestBed.inject(ProfileService);
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it("should be created", () => {
		expect(service).toBeTruthy();
	});

	describe("getProfiles", () => {
		it("should return an array of profiles (success)", () => {
			const mockResponse: ApiResponse<Profile[]> = { status: "success", data: profilesDb };

			service.getProfiles().subscribe((data) => {
				expect(data).toEqual(profilesDb);
				expect(data.length).toBe(3);
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse);
		});
	});

	describe("getProfileById", () => {
		it("should return a single profile by id (success)", () => {
			const mockProfile = profilesDb[0];
			const mockResponse: ApiResponse<Profile> = { status: "success", data: mockProfile };

			service.getProfileById(1).subscribe((data) => {
				expect(data).toEqual(mockProfile);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse);
		});

		it("should handle 404 if profile does not exist (failure)", () => {
			const mockResponse: ApiResponse<Profile> = { status: "Error: Perfil no existe", data: null! };

			service.getProfileById(99).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Perfil no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("GET");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("createProfile", () => {
		it("should create a new profile (success)", () => {
			const newProfileDto: ProfileCreate = { name: "Nuevo Perfil", description: "Desc", optionIds: [1] };
			const createdProfile: Profile = { id: 4, name: "Nuevo Perfil", description: "Desc", createdAt: new Date(), updatedAt: new Date(), options: [] };
			const mockResponse: ApiResponse<Profile> = { status: "success", data: createdProfile };

			service.createProfile(newProfileDto).subscribe((data) => {
				expect(data).toEqual(createdProfile);
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			expect(req.request.body).toEqual(newProfileDto);
			req.flush(mockResponse, { status: 201, statusText: "Created" });
		});

		it("should handle 400 if profile already exists (failure)", () => {
			const existingProfileDto: ProfileCreate = { name: "Admin", description: "Admin", optionIds: [1] };
			const mockResponse: ApiResponse<Profile> = { status: "Error: Perfil ya existe", data: null! };

			service.createProfile(existingProfileDto).subscribe({
				next: () => expect.fail("should have failed with the 400 error"),
				error: (error) => {
					expect(error.status).toBe(400);
					expect(error.error.status).toBe("Error: Perfil ya existe");
				}
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			req.flush(mockResponse, { status: 400, statusText: "Bad Request" });
		});

		it("should handle 404 if related options do not exist (failure)", () => {
			const profileDto: ProfileCreate = { name: "Valid", description: "Desc", optionIds: [99] };
			const mockResponse: ApiResponse<Profile> = { status: "Error: Una de las opciones no existe", data: null! };

			service.createProfile(profileDto).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Una de las opciones no existe");
				}
			});

			const req = httpMock.expectOne(baseUrl);
			expect(req.request.method).toBe("POST");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("updateProfile", () => {
		it("should update an existing profile (success)", () => {
			const updateDto = { name: "Admin Updated", description: "Desc", optionIds: [1] } as unknown as ProfileUpdate;
			const updatedProfile: Profile = { id: 1, name: "Admin Updated", description: "Desc", createdAt: new Date(), updatedAt: new Date(), options: [] };
			const mockResponse: ApiResponse<Profile> = { status: "success", data: updatedProfile };

			service.updateProfile(1, updateDto).subscribe((data) => {
				expect(data).toEqual(updatedProfile);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("PUT");
			expect(req.request.body).toEqual(updateDto);
			req.flush(mockResponse);
		});

		it("should handle 400 if profile name is taken by another (failure)", () => {
			const updateDto = { name: "Support", description: "Desc", optionIds: [1] } as unknown as ProfileUpdate;
			const mockResponse: ApiResponse<Profile> = { status: "Error: Perfil ya existe", data: null! };

			service.updateProfile(1, updateDto).subscribe({
				next: () => expect.fail("should have failed with the 400 error"),
				error: (error) => {
					expect(error.status).toBe(400);
					expect(error.error.status).toBe("Error: Perfil ya existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("PUT");
			req.flush(mockResponse, { status: 400, statusText: "Bad Request" });
		});

		it("should handle 404 if profile does not exist (failure)", () => {
			const updateDto = { name: "Fantasma", description: "Desc", optionIds: [1] } as unknown as ProfileUpdate;
			const mockResponse: ApiResponse<Profile> = { status: "Error: Perfil no existe", data: null! };

			service.updateProfile(99, updateDto).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Perfil no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("PUT");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});

	describe("deleteProfile", () => {
		it("should delete a profile (success)", () => {
			const mockResponse: ApiResponse<boolean> = { status: "success", data: true };

			service.deleteProfile(1).subscribe((data) => {
				expect(data).toBe(true);
			});

			const req = httpMock.expectOne(`${baseUrl}/1`);
			expect(req.request.method).toBe("DELETE");
			req.flush(mockResponse);
		});

		it("should handle 404 if profile does not exist (failure)", () => {
			const mockResponse: ApiResponse<boolean> = { status: "Error: Perfil no existe", data: null! };

			service.deleteProfile(99).subscribe({
				next: () => expect.fail("should have failed with the 404 error"),
				error: (error) => {
					expect(error.status).toBe(404);
					expect(error.error.status).toBe("Error: Perfil no existe");
				}
			});

			const req = httpMock.expectOne(`${baseUrl}/99`);
			expect(req.request.method).toBe("DELETE");
			req.flush(mockResponse, { status: 404, statusText: "Not Found" });
		});
	});
});
