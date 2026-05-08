import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";
import { vi } from "vitest";

import { OptionComponent } from "./option.component";
import { OptionService } from "../../../services";
import { Option } from "../../../types";

describe("OptionComponent", () => {
	let component: OptionComponent;
	let fixture: ComponentFixture<OptionComponent>;
	let optionServiceMock: { getOptions: ReturnType<typeof vi.fn> };

	beforeEach(async () => {
		optionServiceMock = {
			getOptions: vi.fn()
		};

		await TestBed.configureTestingModule({
			declarations: [OptionComponent],
			providers: [{ provide: OptionService, useValue: optionServiceMock }]
		}).compileComponents();
	});

	it("should create", () => {
		optionServiceMock.getOptions.mockReturnValue(of([]));
		fixture = TestBed.createComponent(OptionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		expect(component).toBeTruthy();
	});

	it("should load options successfully", () => {
		const mockOptions: Option[] = [
			{ id: 1, name: "Option 1", path: "/opt1", icon: "icon1", module: { id: 1, name: "Mod 1", description: "Desc", active: true } }
		];
		optionServiceMock.getOptions.mockReturnValue(of(mockOptions));

		fixture = TestBed.createComponent(OptionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();

		expect(component.options()).toEqual(mockOptions);
	});

	it("should handle error when loading options", () => {
		const error = new Error("Failed to load");
		optionServiceMock.getOptions.mockReturnValue(throwError(() => error));

		expect(() => {
			fixture = TestBed.createComponent(OptionComponent);
			component = fixture.componentInstance;
			fixture.detectChanges();
			component.options();
		}).toThrowError("Failed to load");
	});
});
