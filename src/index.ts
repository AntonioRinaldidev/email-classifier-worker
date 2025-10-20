import { Env, EmailInput, ClassificationOutput } from './types/DataDTOs';

const SYSTEM_PROMPT = `You are an email classifier. Analyze emails and respond with ONLY this exact JSON format:
{"content": {"category":"CategoryName"}}

Categories:
- Personal: personal or private communication
- Business: work-related communication (not dev/billing specific)
- Development: developer tools, APIs, deployments, GitHub, CI/CD, code errors
- Billing: invoices, payments, subscriptions, charges
- Notification: automated alerts (login, password reset, system status)
- Marketing / Newsletter: newsletters, promotions, job alerts, product updates, career insights
- Shit: spam, unsolicited, or suspicious messages

CRITICAL: Always respond with: {"content": {"category":"CategoryName"}}`;

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		console.log('Request received:', request.method);
		
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		};

		if (request.method === 'OPTIONS') {
			return new Response(null, { headers: corsHeaders });
		}

		if (request.method !== 'POST') {
			return new Response(
				JSON.stringify({ error: 'Method not allowed. Use POST.' }),
				{ 
					status: 405, 
					headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
				}
			);
		}

		try {
			console.log('Parsing body...');
			const input: EmailInput = await request.json();

			if (!input.subject || !input.body || !input.from) {
				return new Response(
					JSON.stringify({ error: 'Missing required fields: subject, body, from' }),
					{ 
						status: 400, 
						headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
					}
				);
			}

			// Tronca body se troppo lungo
			let processedBody = cleanEmailBody(input.body);
			const truncatedBody = processedBody.length > 2000 
				? processedBody.substring(0, 2000) + '...' 
				: processedBody;

			const userPrompt = `Classify this email:
			From: ${input.from}
			Subject: ${input.subject}
			Body: ${truncatedBody}`;

			console.log('Calling AI...');
			const response = await env.AI.run('@cf/meta/llama-3.2-1b-instruct', {
				messages: [
					{ role: 'system', content: SYSTEM_PROMPT },
					{ role: 'user', content: userPrompt }
				],
				max_tokens: 100,
				temperature: 0.1,
			});
			console.log('AI response:', response);

			let category: string;
			try {
				const aiResponse = (response as any).response;
				console.log('Raw AI response:', aiResponse);
				const parsed = JSON.parse(aiResponse);
				
				// Il modello 3.2-3b restituisce: {"content": {"category":"..."}}
				if (parsed.content && parsed.content.category) {
					category = parsed.content.category;
				} else if (parsed.category) {
					// Fallback per altri formati
					category = parsed.category;
				} else {
					category = 'Unknown';
				}
			} catch (parseError) {
				console.error('Parse error:', parseError);
				// Fallback: extract category from text
				const aiResponse = (response as any).response;
				const match = aiResponse.match(/"category":\s*"([^"]+)"/);
				category = match ? match[1] : 'Unknown';
			}

			console.log('Final category:', category);
			return new Response(
				JSON.stringify({ category } as ClassificationOutput),
				{ 
					status: 200, 
					headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
				}
			);

		} catch (error) {
			console.error('Error:', error);
			return new Response(
				JSON.stringify({ 
					error: 'Internal server error',
					details: error instanceof Error ? error.message : 'Unknown error'
				}),
				{ 
					status: 500, 
					headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
				}
			);
		}
	},
};

function cleanEmailBody(body: string): string {
    let cleaned = body;
    
    // Rimuovi URLs (http/https)
    cleaned = cleaned.replace(/https?:\/\/[^\s]+/g, '[link]');
    
    // Rimuovi email addresses
    cleaned = cleaned.replace(/[\w.-]+@[\w.-]+\.\w+/g, '[email]');
    
    // Rimuovi linee di separazione ripetute
    cleaned = cleaned.replace(/-{3,}/g, '');
    cleaned = cleaned.replace(/={3,}/g, '');
    
    // Rimuovi spazi bianchi multipli
    cleaned = cleaned.replace(/\s+/g, ' ');
    
    // Rimuovi newlines multipli
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
    
    // Trim
    cleaned = cleaned.trim();
    
    return cleaned;
}