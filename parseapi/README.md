# ParseAPI for JavaScript and TypeScript

Install [`@parseapi/sdk`](https://www.npmjs.com/package/@parseapi/sdk) for Node.js.

```bash
npm install @parseapi/sdk
```

```ts
import { parseAPI } from '@parseapi/sdk';

const parse = parseAPI('your-api-key');
const country = await parse.country('US');
```
