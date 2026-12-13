import { providers } from '../server/providers.js';

export default function handler(request, response) {
  return providers(request, response);
}
