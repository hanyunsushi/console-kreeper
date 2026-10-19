import type { Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
export function qingzhouCallbackHandoff(req: IncomingMessage, res: ServerResponse, next: () => void): void
export function authCallbackPlugin(): Plugin
