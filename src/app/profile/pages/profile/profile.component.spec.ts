import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";
import { vi } from "vitest";

import { ProfileComponent } from "./profile.component";
import { ProfileService } from "../../../services";
import { Profile } from "../../../types";

describe("ProfileComponent", () => {
	let component: ProfileComponent;
	let fixture: ComponentFixture<ProfileComponent>;
	let profileServiceMock: { getProfiles: ReturnType<typeof vi.fn> };

	beforeEach(async () => {
		profileServiceMock = {
			getProfiles: vi.fn()
		};

		await TestBed.configureTestingModule({
			declarations: [ProfileComponent],
			providers: [{ provide: ProfileService, useValue: profileServiceMock }]
		}).compileComponents();
	});

	it("should create", () => {
		profileServiceMock.getProfiles.mockReturnValue(of([]));
		fixture = TestBed.createComponent(ProfileComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		expect(component).toBeTruthy();
	});

	it("should load profiles successfully", () => {
		const mockProfiles: Profile[] = [
			{ id: 1, name: "Profile 1", description: "Desc", createdAt: new Date(), updatedAt: new Date(), options: [] }
		];
		profileServiceMock.getProfiles.mockReturnValue(of(mockProfiles));

		fixture = TestBed.createComponent(ProfileComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();

		expect(component.profiles()).toEqual(mockProfiles);
	});

	it("should handle error when loading profiles", () => {
		const error = new Error("Failed to load");
		profileServiceMock.getProfiles.mockReturnValue(throwError(() => error));

		expect(() => {
			fixture = TestBed.createComponent(ProfileComponent);
			component = fixture.componentInstance;
			fixture.detectChanges();
			component.profiles();
		}).toThrowError("Failed to load");
	});
});
