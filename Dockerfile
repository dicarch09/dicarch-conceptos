# conceptos.dicarch.com: build estático de Astro + servidor sin dependencias.

# ---- build: construye y revisa presupuestos y reglas ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Si una página se pasa del presupuesto o rompe una regla, el deploy falla.
RUN npm run build && npm run presupuesto && npm run reglas

# ---- runtime: solo dist/ y server.mjs, sin node_modules ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
# Railway entrega PORT; 8080 si no.
ENV PORT=8080
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.mjs ./server.mjs
COPY --from=build /app/package.json ./package.json
USER node
EXPOSE 8080
CMD ["node", "./server.mjs"]
