import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";
import { vi } from "vitest";

import { ModuleComponent } from "./module.component";
import { ModuleService } from "../../../services";
import { Module } from "../../../types";

describe("ModuleComponent", () => {
	let component: ModuleComponent;
	let fixture: ComponentFixture<ModuleComponent>;
	let moduleServiceMock: { getModules: ReturnType<typeof vi.fn> };

	beforeEach(async () => {
		moduleServiceMock = {
			getModules: vi.fn()
		};

		await TestBed.configureTestingModule({
			declarations: [ModuleComponent],
			providers: [{ provide: ModuleService, useValue: moduleServiceMock }]
		}).compileComponents();
	});

	it("should create", () => {
		moduleServiceMock.getModules.mockReturnValue(of([]));
		fixture = TestBed.createComponent(ModuleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		expect(component).toBeTruthy();
	});

	it("should load modules successfully", () => {
		const mockModules: Module[] = [
			{ id: 1, name: "Module 1", description: "Desc 1", active: true }
		];
		moduleServiceMock.getModules.mockReturnValue(of(mockModules));

		fixture = TestBed.createComponent(ModuleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();

		expect(component.modules()).toEqual(mockModules);
	});

	it("should handle error when loading modules", () => {
		const error = new Error("Failed to load");
		moduleServiceMock.getModules.mockReturnValue(throwError(() => error));

		expect(() => {
			fixture = TestBed.createComponent(ModuleComponent);
			component = fixture.componentInstance;
			fixture.detectChanges();
			component.modules();
		}).toThrowError("Failed to load");
	});
});
