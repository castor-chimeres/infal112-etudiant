FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci --no-audit
COPY src src
RUN npm run build && npm prune --omit=dev --no-audit
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
WORKDIR /app
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
USER 1000
EXPOSE 3000
CMD ["node","dist/main.js"]
