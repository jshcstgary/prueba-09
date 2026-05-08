import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { OptionService } from "../../../services";

@Component({
	selector: "app-option",
	standalone: false,
	templateUrl: "./option.component.html",
	styles: ``
})
export class OptionComponent {
	private optionService = inject(OptionService);
	public options = toSignal(this.optionService.getOptions(), { initialValue: undefined });
}
