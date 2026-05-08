import { Option } from "../../app/types";
import { modulesDb } from "./module.db";

export let optionsDb: Option[] = [
	{
		id: 1,
		name: "Módulos",
		path: "/modules",
		icon: "view_module",
		module: modulesDb[0]
	},
	{
		id: 2,
		name: "Perfiles",
		path: "/profiles",
		icon: "manage_accounts",
		module: modulesDb[0]
	},
	{
		id: 3,
		name: "Opciones",
		path: "/options",
		icon: "settings",
		module: modulesDb[0]
	},
	{
		id: 4,
		name: "Tickets",
		path: "/tickets",
		icon: "confirmation_number",
		module: modulesDb[1]
	},
	{
		id: 5,
		name: "Usuarios",
		path: "/users",
		icon: "people",
		module: modulesDb[2]
	}
];
