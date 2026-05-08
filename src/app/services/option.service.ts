import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environments/environment";
import { Option, OptionCreate, OptionUpdate, ApiResponse } from "../types";
import { map } from "rxjs/operators";

@Injectable({
	providedIn: "root"
})
export class OptionService {
	private http = inject(HttpClient);
	private url = `${environment.baseUrl}${environment.urlPrefix}${environment.optionPath}`;

	getOptions() {
		return this.http.get<ApiResponse<Option[]>>(this.url).pipe(map((response) => response.data));
	}

	getOptionById(id: number) {
		return this.http.get<ApiResponse<Option>>(`${this.url}/${id}`).pipe(map((response) => response.data));
	}

	createOption(option: OptionCreate) {
		return this.http.post<ApiResponse<Option>>(this.url, option).pipe(map((response) => response.data));
	}

	updateOption(id: number, option: OptionUpdate) {
		return this.http.put<ApiResponse<Option>>(`${this.url}/${id}`, option).pipe(map((response) => response.data));
	}

	deleteOption(id: number) {
		return this.http.delete<ApiResponse<boolean>>(`${this.url}/${id}`).pipe(map((response) => response.data));
	}
}
