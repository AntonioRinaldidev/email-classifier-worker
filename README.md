# Email Classifier Worker

Cloudflare Worker that uses AI to automatically classify emails into predefined categories.

## 🚀 Features

- **AI-Powered Classification**: Uses Llama 3.2-1B-instruct for accurate email categorization
- **7 Categories**: Personal, Business, Development, Billing, Notification, Marketing, Shit (spam)
- **Text Cleaning**: Automatically removes URLs, tracking tokens, and unnecessary content
- **Cost-Efficient**: ~2 neuroni per email with Cloudflare Workers AI
- **Fast**: Edge deployment with low latency worldwide

## 📋 Categories

- **Personal**: Personal or private communication
- **Business**: Work-related communication (non-technical)
- **Development**: Developer tools, APIs, GitHub, CI/CD, deployments
- **Billing**: Invoices, payments, subscriptions
- **Notification**: Automated alerts (login, password reset, system status)
- **Marketing**: Newsletters, promotions, job alerts, product updates
- **Shit**: Spam, unsolicited, or suspicious messages

## 🛠️ Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Cloudflare account](https://dash.cloudflare.com/sign-up)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

## 📦 Installation

1. **Clone the repository**
```bash
git clone https://github.com/AntonioRinaldiDev/email-classifier-worker.git
cd email-classifier-worker
```

2. **Install dependencies**
```bash
npm install
```

3. **Install Cloudflare Workers types**
```bash
npm install -D @cloudflare/workers-types
```

4. **Generate Cloudflare types**
```bash
npm run cf-typegen
```
This will create `worker-configuration.d.ts` with proper type definitions for Workers AI.

5. **Login to Cloudflare**
```bash
npx wrangler login
```

6. **Configure wrangler.json**

The `wrangler.json` is already configured with the AI binding:
```json
{
  "name": "your-worker-name",
  "main": "src/index.ts",
  "compatibility_date": "2024-01-01",
  "observability": {
    "enabled": true
  },
  "ai": {
    "binding": "AI"
  }
}
```

**Important**: Update the `name` field to something unique for your deployment.

7. **Verify TypeScript configuration**

The `tsconfig.json` should include Cloudflare Workers types:
```json
{
  "compilerOptions": {
    "types": ["@cloudflare/workers-types"],
    ...
  }
}
```

This is already configured in the repository.


## 🚀 Deployment

**Deploy to Cloudflare Workers:**
```bash
npm run deploy
```

Your worker will be available at:
```
https://your-worker-name.your-account.workers.dev
```

## 🧪 Local Development

**Start local development server:**
```bash
npm run dev
```

The worker will be available at `http://localhost:8787`

**View logs in real-time:**
```bash
npx wrangler tail
```

## 📖 API Usage

### Endpoint
```
POST https://your-worker-name.your-account.workers.dev
```

### Request Body
```json
{
  "from": "sender@example.com",
  "subject": "Your invoice is ready",
  "body": "Your payment of $29.99 is due on March 15th..."
}
```

### Response
```json
{
  "category": "Billing"
}
```

### Example with curl
```bash
curl -X POST https://your-worker-name.your-account.workers.dev \
  -H "Content-Type: application/json" \
  -d '{
    "from": "notifications@github.com",
    "subject": "GitHub Action failed",
    "body": "Your workflow run failed in repository your-repo"
  }'
```

### Example with JavaScript
```javascript
const response = await fetch('https://your-worker-name.your-account.workers.dev', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    from: 'billing@stripe.com',
    subject: 'Your invoice is ready',
    body: 'Your payment of $29.99 is due'
  })
});

const { category } = await response.json();
console.log(category); // "Billing"
```

## 🔧 Configuration

### Change AI Model

Edit `src/index.ts` to use a different model:
```typescript
const response = await env.AI.run('@cf/meta/llama-3.2-1b-instruct', {
  // For faster/cheaper classification (less accurate)
  // '@cf/meta/llama-3.2-1b-instruct'
  
  // For better quality (slower/more expensive)
  // '@cf/meta/llama-3-8b-instruct'
});
```

### Adjust Text Cleaning

Modify the `cleanEmailBody()` function in `src/index.ts` to customize text preprocessing.

### Modify Categories

Update the `SYSTEM_PROMPT` in `src/index.ts` to add/remove categories.



## 📁 Project Structure
```
email-classifier-worker/
├── src/
│   ├── index.ts              # Main worker logic
│   └── types/
│       └── DataDTOs.ts       # TypeScript interfaces
├── wrangler.json             # Cloudflare Worker configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Dependencies
└── README.md                 # This file
```

## 🔍 Troubleshooting

### "Credentials not found" error
Make sure you're logged in:
```bash
npx wrangler login
```

### SSL Issues
If you encounter SSL certificate errors, ensure your system certificates are up to date:
```bash
# Ubuntu/Debian
sudo apt update && sudo apt install ca-certificates

# macOS
brew install ca-certificates
```
### TypeScript Errors

If you see TypeScript errors like "Cannot find name 'Request'" or "Cannot find name 'Ai'":

1. **Regenerate types:**
```bash
npm run cf-typegen
```

2. **Verify Cloudflare Workers types are installed:**
```bash
npm list @cloudflare/workers-types
```

3. **Restart your IDE/editor** to pick up the new type definitions

	 
### Rate Limiting
If you hit the free tier limit, upgrade to a paid plan or optimize your usage:
- Use Llama 3.2-1B for cheaper classification
- Cache results for similar emails
- Batch process emails

## 🤝 Integration Examples

### n8n Workflow

1. Add **HTTP Request** node
2. Configure:
   - Method: `POST`
   - URL: `https://your-worker-name.your-account.workers.dev`
   - Body: JSON with `from`, `subject`, `body` fields
3. Use `{{ $json.category }}` in subsequent nodes

### Make.com / Zapier

Use HTTP module with POST request and map email fields to the request body.

## 📝 License

MIT

## 🙏 Acknowledgments

- Built with [Cloudflare Workers](https://workers.cloudflare.com/)
- Powered by [Llama 3.2](https://www.llama.com/) by Meta

## 🐛 Issues

Found a bug? [Open an issue](https://github.com/yAntonioRinaldiDev/email-classifier-worker/issues)

## 📧 Contact

Project Link: [https://github.com/AntonioRinaldiDev/email-classifier-worker](https://github.com/AntonioRinaldiDev/email-classifier-worker)
