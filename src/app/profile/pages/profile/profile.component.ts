import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ProfileService } from "../../../services";

@Component({
	selector: "app-profile",
	standalone: false,
	templateUrl: "./profile.component.html",
	styles: ``
})
export class ProfileComponent {
	private profileService = inject(ProfileService);
	public profiles = toSignal(this.profileService.getProfiles(), { initialValue: undefined });
}
