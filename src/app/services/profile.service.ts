import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environments/environment";
import { Profile, ProfileCreate, ProfileUpdate, ApiResponse } from "../types";
import { map } from "rxjs/operators";

@Injectable({
	providedIn: "root"
})
export class ProfileService {
	private http = inject(HttpClient);
	private url = `${environment.baseUrl}${environment.urlPrefix}${environment.profilePath}`;

	getProfiles() {
		return this.http.get<ApiResponse<Profile[]>>(this.url).pipe(map((response) => response.data));
	}

	getProfileById(id: number) {
		return this.http.get<ApiResponse<Profile>>(`${this.url}/${id}`).pipe(map((response) => response.data));
	}

	createProfile(profile: ProfileCreate) {
		return this.http.post<ApiResponse<Profile>>(this.url, profile).pipe(map((response) => response.data));
	}

	updateProfile(id: number, profile: ProfileUpdate) {
		return this.http.put<ApiResponse<Profile>>(`${this.url}/${id}`, profile).pipe(map((response) => response.data));
	}

	deleteProfile(id: number) {
		return this.http.delete<ApiResponse<boolean>>(`${this.url}/${id}`).pipe(map((response) => response.data));
	}
}
