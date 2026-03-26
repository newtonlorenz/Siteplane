import { errorCodes } from "../../../../../packages/domain/src/contracts/error-codes";
import { getSessionCookieName } from "../../plugins/auth";

type OpenApiSchema = Record<string, unknown>;

function jsonContent(schema: OpenApiSchema) {
  return {
    "application/json": {
      schema,
    },
  };
}

function successResponse(description: string, dataSchema: OpenApiSchema = {}) {
  return {
    content: jsonContent({
      additionalProperties: false,
      properties: {
        data: dataSchema,
        ok: {
          const: true,
          type: "boolean",
        },
      },
      required: ["ok", "data"],
      type: "object",
    }),
    description,
  };
}

function errorResponse(description: string) {
  return {
    content: jsonContent({
      additionalProperties: false,
      properties: {
        error: {
          additionalProperties: false,
          properties: {
            code: {
              enum: [...errorCodes],
              type: "string",
            },
            details: {},
            message: {
              type: "string",
            },
          },
          required: ["code", "message"],
          type: "object",
        },
        ok: {
          const: false,
          type: "boolean",
        },
      },
      required: ["ok", "error"],
      type: "object",
    }),
    description,
  };
}

function authResponses() {
  return {
    401: errorResponse("Authentication is required or the provided credentials are invalid."),
  };
}

function authenticatedApiSecurity() {
  return [{ BearerToken: [] }, { SessionCookie: [] }];
}

export function createOpenApiDocument() {
  return {
    components: {
      parameters: {
        ItemId: {
          in: "path",
          name: "id",
          required: true,
          schema: {
            type: "string",
          },
        },
        ThemeFilePath: {
          in: "query",
          name: "path",
          required: true,
          schema: {
            type: "string",
          },
        },
      },
      requestBodies: {
        AssetUpload: {
          content: {
            "multipart/form-data": {
              schema: {
                properties: {
                  file: {
                    format: "binary",
                    type: "string",
                  },
                },
                required: ["file"],
                type: "object",
              },
            },
          },
          required: true,
        },
        AuthCredentials: {
          content: jsonContent({
            additionalProperties: false,
            properties: {
              email: {
                format: "email",
                type: "string",
              },
              password: {
                minLength: 1,
                type: "string",
              },
            },
            required: ["email", "password"],
            type: "object",
          }),
          required: true,
        },
        BackupRestoreRequest: {
          content: jsonContent({
            additionalProperties: false,
            properties: {
              confirm: {
                const: true,
                type: "boolean",
              },
            },
            required: ["confirm"],
            type: "object",
          }),
          required: true,
        },
        NavigationApplyRequest: {
          content: jsonContent({
            additionalProperties: false,
            properties: {
              items: {
                items: {
                  additionalProperties: true,
                  type: "object",
                },
                type: "array",
              },
            },
            type: "object",
          }),
          required: true,
        },
        SiteSettingsWriteRequest: {
          content: jsonContent({
            additionalProperties: false,
            properties: {
              canonicalUrl: {
                type: ["string", "null"],
              },
              tagline: {
                type: ["string", "null"],
              },
              title: {
                minLength: 1,
                type: "string",
              },
            },
            required: ["title"],
            type: "object",
          }),
          required: true,
        },
        ThemeFileWriteRequest: {
          content: jsonContent({
            additionalProperties: false,
            properties: {
              content: {
                type: "string",
              },
              path: {
                type: "string",
              },
            },
            required: ["path"],
            type: "object",
          }),
          required: true,
        },
        VersionedDocWriteRequest: {
          content: jsonContent({
            additionalProperties: true,
            properties: {
              bodyHtml: {
                type: "string",
              },
              section: {
                type: ["string", "null"],
              },
              seoDescription: {
                type: ["string", "null"],
              },
              seoTitle: {
                type: ["string", "null"],
              },
              slug: {
                type: "string",
              },
              title: {
                type: "string",
              },
            },
            type: "object",
          }),
          required: true,
        },
        VersionedPageWriteRequest: {
          content: jsonContent({
            additionalProperties: true,
            properties: {
              bodyHtml: {
                type: "string",
              },
              parentId: {
                type: ["string", "null"],
              },
              path: {
                type: "string",
              },
              seoDescription: {
                type: ["string", "null"],
              },
              seoTitle: {
                type: ["string", "null"],
              },
              slug: {
                type: "string",
              },
              summary: {
                type: ["string", "null"],
              },
              template: {
                enum: ["blog_index", "docs_index", "page"],
                type: "string",
              },
              title: {
                type: "string",
              },
            },
            type: "object",
          }),
          required: true,
        },
        VersionedPostWriteRequest: {
          content: jsonContent({
            additionalProperties: true,
            properties: {
              bodyHtml: {
                type: "string",
              },
              publishedAt: {
                type: ["string", "null"],
              },
              seoDescription: {
                type: ["string", "null"],
              },
              seoTitle: {
                type: ["string", "null"],
              },
              slug: {
                type: "string",
              },
              summary: {
                type: ["string", "null"],
              },
              title: {
                type: "string",
              },
            },
            type: "object",
          }),
          required: true,
        },
      },
      responses: {
        AuthRequired: errorResponse("Authentication is required."),
        Conflict: errorResponse(
          "The request could not be completed because the system is in a conflicting state.",
        ),
        InvalidInput: errorResponse("The request body or parameters were invalid."),
        InvalidPath: errorResponse("The requested theme file path is not allowed."),
        InvalidReleaseTransition: errorResponse("The requested release transition is not allowed."),
        NotFound: errorResponse("The requested resource was not found."),
      },
      securitySchemes: {
        BearerToken: {
          bearerFormat: "token",
          scheme: "bearer",
          type: "http",
        },
        SessionCookie: {
          in: "cookie",
          name: getSessionCookieName(),
          type: "apiKey",
        },
      },
    },
    info: {
      description:
        "Siteplane is a website CMS for agents. The JSON API manages structured content, theme files, assets, previews, releases, backups, and rollback workflows for a single-site v0 runtime.",
      title: "Siteplane API",
      version: "0.1.0",
    },
    openapi: "3.1.0",
    paths: {
      "/api/assets": {
        get: {
          responses: {
            200: successResponse("List uploaded assets.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List uploaded assets",
          tags: ["assets"],
        },
      },
      "/api/assets/upload": {
        post: {
          requestBody: {
            $ref: "#/components/requestBodies/AssetUpload",
          },
          responses: {
            200: successResponse("Upload an asset and create a versioned asset record.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Upload an asset",
          tags: ["assets"],
        },
      },
      "/api/auth/bootstrap": {
        post: {
          requestBody: {
            $ref: "#/components/requestBodies/AuthCredentials",
          },
          responses: {
            200: successResponse(
              "Bootstrap the first admin user or log in with the bootstrap credentials.",
              {
                additionalProperties: false,
                properties: {
                  token: {
                    type: "string",
                  },
                  user: {
                    additionalProperties: false,
                    properties: {
                      email: {
                        format: "email",
                        type: "string",
                      },
                      id: {
                        type: "string",
                      },
                    },
                    required: ["id", "email"],
                    type: "object",
                  },
                },
                required: ["token", "user"],
                type: "object",
              },
            ),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            401: {
              $ref: "#/components/responses/AuthRequired",
            },
          },
          summary: "Bootstrap the first admin user",
          tags: ["auth"],
        },
      },
      "/api/auth/login": {
        post: {
          requestBody: {
            $ref: "#/components/requestBodies/AuthCredentials",
          },
          responses: {
            200: successResponse("Create a session cookie for the ops UI.", {
              additionalProperties: false,
              properties: {
                sessionId: {
                  type: "string",
                },
              },
              required: ["sessionId"],
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            401: {
              $ref: "#/components/responses/AuthRequired",
            },
          },
          summary: "Create a session",
          tags: ["auth"],
        },
      },
      "/api/auth/logout": {
        post: {
          responses: {
            200: successResponse("Clear the current session cookie when present.", {
              additionalProperties: false,
              properties: {
                loggedOut: {
                  const: true,
                  type: "boolean",
                },
              },
              required: ["loggedOut"],
              type: "object",
            }),
          },
          summary: "Clear the current session",
          tags: ["auth"],
        },
      },
      "/api/backups": {
        get: {
          responses: {
            200: successResponse("List backup bundles.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List backups",
          tags: ["backups"],
        },
        post: {
          responses: {
            200: successResponse("Create a site-level backup bundle.", {
              additionalProperties: true,
              type: "object",
            }),
            500: {
              $ref: "#/components/responses/Conflict",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Create a backup",
          tags: ["backups"],
        },
      },
      "/api/backups/{id}/restore": {
        post: {
          parameters: [{ $ref: "#/components/parameters/ItemId" }],
          requestBody: {
            $ref: "#/components/requestBodies/BackupRestoreRequest",
          },
          responses: {
            200: successResponse("Restore a prior backup bundle.", {
              additionalProperties: true,
              type: "object",
            }),
            400: errorResponse(
              "Restore requires explicit confirmation and a valid backup transition.",
            ),
            404: {
              $ref: "#/components/responses/NotFound",
            },
            500: errorResponse("Backup restore failed."),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Restore a backup",
          tags: ["backups"],
        },
      },
      "/api/docs": {
        get: {
          responses: {
            200: successResponse("List docs records.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List docs",
          tags: ["docs"],
        },
      },
      "/api/docs/{id}": {
        put: {
          parameters: [{ $ref: "#/components/parameters/ItemId" }],
          requestBody: {
            $ref: "#/components/requestBodies/VersionedDocWriteRequest",
          },
          responses: {
            200: successResponse("Create or update a docs draft.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Upsert a docs draft",
          tags: ["docs"],
        },
      },
      "/api/navigation": {
        get: {
          responses: {
            200: successResponse("Read the current navigation tree.", {
              additionalProperties: true,
              type: "object",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Get navigation",
          tags: ["navigation"],
        },
        put: {
          requestBody: {
            $ref: "#/components/requestBodies/NavigationApplyRequest",
          },
          responses: {
            200: successResponse("Replace the navigation tree.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Replace navigation",
          tags: ["navigation"],
        },
      },
      "/api/openapi": {
        get: {
          responses: {
            200: {
              content: jsonContent({
                properties: {
                  info: {
                    type: "object",
                  },
                  openapi: {
                    type: "string",
                  },
                  paths: {
                    type: "object",
                  },
                },
                required: ["openapi", "info", "paths"],
                type: "object",
              }),
              description: "The OpenAPI 3.1 document for the JSON API.",
            },
          },
          summary: "Get the OpenAPI document",
          tags: ["system"],
        },
      },
      "/api/pages": {
        get: {
          responses: {
            200: successResponse("List pages.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List pages",
          tags: ["pages"],
        },
      },
      "/api/pages/{id}": {
        put: {
          parameters: [{ $ref: "#/components/parameters/ItemId" }],
          requestBody: {
            $ref: "#/components/requestBodies/VersionedPageWriteRequest",
          },
          responses: {
            200: successResponse("Create or update a page draft.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Upsert a page draft",
          tags: ["pages"],
        },
      },
      "/api/posts": {
        get: {
          responses: {
            200: successResponse("List blog posts.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List posts",
          tags: ["posts"],
        },
      },
      "/api/posts/{id}": {
        put: {
          parameters: [{ $ref: "#/components/parameters/ItemId" }],
          requestBody: {
            $ref: "#/components/requestBodies/VersionedPostWriteRequest",
          },
          responses: {
            200: successResponse("Create or update a post draft.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Upsert a post draft",
          tags: ["posts"],
        },
      },
      "/api/previews": {
        get: {
          responses: {
            200: successResponse("List preview releases.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List preview releases",
          tags: ["releases"],
        },
        post: {
          responses: {
            200: successResponse("Build an immutable preview release.", {
              additionalProperties: true,
              type: "object",
            }),
            500: {
              $ref: "#/components/responses/Conflict",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Create a preview release",
          tags: ["releases"],
        },
      },
      "/api/releases": {
        get: {
          responses: {
            200: successResponse("List release records.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List releases",
          tags: ["releases"],
        },
      },
      "/api/releases/{id}/rollback": {
        post: {
          parameters: [{ $ref: "#/components/parameters/ItemId" }],
          responses: {
            200: successResponse("Roll back the live site to a prior release.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidReleaseTransition",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Roll back a live release",
          tags: ["releases"],
        },
      },
      "/api/releases/publish": {
        post: {
          responses: {
            200: successResponse("Publish the current draft as a live release.", {
              additionalProperties: true,
              type: "object",
            }),
            500: {
              $ref: "#/components/responses/Conflict",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Publish a live release",
          tags: ["releases"],
        },
      },
      "/api/site": {
        get: {
          responses: {
            200: successResponse("Inspect the current site and release counts.", {
              additionalProperties: false,
              properties: {
                counts: {
                  additionalProperties: false,
                  properties: {
                    assets: { type: "integer" },
                    docs: { type: "integer" },
                    pages: { type: "integer" },
                    posts: { type: "integer" },
                    themeFiles: { type: "integer" },
                  },
                  required: ["assets", "docs", "pages", "posts", "themeFiles"],
                  type: "object",
                },
                liveReleaseId: {
                  type: ["string", "null"],
                },
                site: {
                  additionalProperties: false,
                  properties: {
                    id: { type: "string" },
                    name: { type: "string" },
                    slug: { type: "string" },
                  },
                  required: ["id", "name", "slug"],
                  type: "object",
                },
              },
              required: ["counts", "liveReleaseId", "site"],
              type: "object",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Inspect the current site",
          tags: ["site"],
        },
      },
      "/api/site-settings": {
        get: {
          responses: {
            200: successResponse("Read the current site settings record.", {
              additionalProperties: true,
              type: "object",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Get site settings",
          tags: ["site-settings"],
        },
        put: {
          requestBody: {
            $ref: "#/components/requestBodies/SiteSettingsWriteRequest",
          },
          responses: {
            200: successResponse("Write site settings.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Update site settings",
          tags: ["site-settings"],
        },
      },
      "/api/theme-files": {
        get: {
          responses: {
            200: successResponse("List theme files.", {
              items: {
                additionalProperties: true,
                type: "object",
              },
              type: "array",
            }),
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "List theme files",
          tags: ["theme"],
        },
      },
      "/api/theme-files/file": {
        get: {
          parameters: [{ $ref: "#/components/parameters/ThemeFilePath" }],
          responses: {
            200: successResponse("Read a theme file by logical path.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidInput",
            },
            404: {
              $ref: "#/components/responses/NotFound",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Get a theme file",
          tags: ["theme"],
        },
        put: {
          requestBody: {
            $ref: "#/components/requestBodies/ThemeFileWriteRequest",
          },
          responses: {
            200: successResponse("Write a draft theme file revision.", {
              additionalProperties: true,
              type: "object",
            }),
            400: {
              $ref: "#/components/responses/InvalidPath",
            },
            ...authResponses(),
          },
          security: authenticatedApiSecurity(),
          summary: "Write a theme file",
          tags: ["theme"],
        },
      },
      "/health": {
        get: {
          responses: {
            200: {
              content: jsonContent({
                additionalProperties: false,
                properties: {
                  ok: {
                    const: true,
                    type: "boolean",
                  },
                },
                required: ["ok"],
                type: "object",
              }),
              description: "Simple health check response.",
            },
          },
          summary: "Health check",
          tags: ["system"],
        },
      },
    },
    servers: [
      {
        description: "Default local development server",
        url: "http://localhost:4000",
      },
    ],
    tags: [
      { name: "system" },
      { name: "auth" },
      { name: "site" },
      { name: "pages" },
      { name: "posts" },
      { name: "docs" },
      { name: "navigation" },
      { name: "site-settings" },
      { name: "theme" },
      { name: "assets" },
      { name: "releases" },
      { name: "backups" },
    ],
  };
}
