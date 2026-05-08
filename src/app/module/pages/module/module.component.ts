import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ModuleService } from "../../../services";

@Component({
	selector: "app-module",
	standalone: false,
	templateUrl: "./module.component.html",
	styles: ``
})
export class ModuleComponent {
	private moduleService = inject(ModuleService);
	public modules = toSignal(this.moduleService.getModules(), { initialValue: undefined });
}
