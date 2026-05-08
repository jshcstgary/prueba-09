import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environments/environment";
import { Module, ModuleCreate, ModuleUpdate, ApiResponse } from "../types";
import { map } from "rxjs/operators";

@Injectable({
	providedIn: "root"
})
export class ModuleService {
	private http = inject(HttpClient);
	private url = `${environment.baseUrl}${environment.urlPrefix}${environment.modulePath}`;

	getModules() {
		return this.http.get<ApiResponse<Module[]>>(this.url).pipe(map((response) => response.data));
	}

	getModuleById(id: number) {
		return this.http.get<ApiResponse<Module>>(`${this.url}/${id}`).pipe(map((response) => response.data));
	}

	createModule(module: ModuleCreate) {
		return this.http.post<ApiResponse<Module>>(this.url, module).pipe(map((response) => response.data));
	}

	updateModule(id: number, module: ModuleUpdate) {
		return this.http.put<ApiResponse<Module>>(`${this.url}/${id}`, module).pipe(map((response) => response.data));
	}

	deleteModule(id: number) {
		return this.http.delete<ApiResponse<boolean>>(`${this.url}/${id}`).pipe(map((response) => response.data));
	}
}
