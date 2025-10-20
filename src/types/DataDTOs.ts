export interface EmailInput {
	subject: string;
	body: string;
	from: string;
}

export interface ClassificationOutput {
	category: string;
}

export interface Env {
	AI: Ai;
}