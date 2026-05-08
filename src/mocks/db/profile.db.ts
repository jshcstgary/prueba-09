import { Profile } from "../../app/types";
import { optionsDb } from "./option.db";

export let profilesDb: Profile[] = [
	{
		id: 1,
		name: "Admin",
		description: "Administrator",
		createdAt: new Date(),
		updatedAt: new Date(),
		options: [...optionsDb]
	},
	{
		id: 2,
		name: "Support",
		description: "Support Profile",
		createdAt: new Date(),
		updatedAt: new Date(),
		options: [optionsDb[3], optionsDb[4]]
	},
	{
		id: 3,
		name: "Cliente",
		description: "Client Profile",
		createdAt: new Date(),
		updatedAt: new Date(),
		options: [optionsDb[3]]
	}
];
