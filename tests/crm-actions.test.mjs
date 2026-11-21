import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cases = [
  {
    "file": "loginByIpAction.ts",
    "name": "loginByIpAddress",
    "args": [
      "127.0.0.1"
    ],
    "payload": {
      "ipAddress": "127.0.0.1"
    },
    "errorMessage": "ورود از طریق آدرس IP با شکست مواجه شد."
  },
  {
    "file": "servicePackages.ts",
    "name": "getActiveServicePackages",
    "args": [
      "renewService",
      "adslPishgaman",
      "1"
    ],
    "payload": {
      "typeOfSale": "renewService",
      "serviceType": "adslPishgaman",
      "providerID": "1"
    },
    "errorMessage": "دریافت بسته‌های سرویس فعال با شکست مواجه شد."
  },
  {
    "file": "sparklerPackages.ts",
    "name": "getActiveSparklerPackages",
    "args": [
      "adslPishgaman",
      "1"
    ],
    "payload": {
      "serviceType": "adslPishgaman",
      "providerID": "1"
    },
    "errorMessage": "دریافت بسته‌های فشفشه فعال با شکست مواجه شد."
  },
  {
    "file": "validationDiscountCodeAction.ts",
    "name": "validationDiscountCode",
    "args": [
      {
        "intUserID": "12",
        "customerService": "1",
        "masterWorkflowID": "1",
        "saleServiceTypeID": "1",
        "discountCode": "TEST",
        "servicePrice": "100"
      }
    ],
    "payload": {
      "intUserID": "12",
      "customerService": "1",
      "masterWorkflowID": "1",
      "saleServiceTypeID": "1",
      "discountCode": "TEST",
      "servicePrice": "100"
    },
    "errorMessage": "اعتبارسنجی کد تخفیف با شکست مواجه شد."
  },
  {
    "file": "checkUserBirthDateAction.ts",
    "name": "checkUserBirthDate",
    "args": [
      "12"
    ],
    "payload": {
      "intUserID": "12"
    },
    "errorMessage": "بررسی تاریخ تولد کاربر با شکست مواجه شد."
  },
  {
    "file": "customerTicketAction.ts",
    "name": "createCustomerTicketRequest",
    "args": [
      {
        "departmentID": 10,
        "intUserID": "12",
        "username": "sample-user",
        "email": "",
        "callSubject": "1",
        "serviceType": "adslPishgaman",
        "problemreviewResultdetails": "Test request"
      }
    ],
    "payload": {
      "departmentID": 10,
      "intUserID": "12",
      "username": "sample-user",
      "email": "",
      "callSubject": "1",
      "serviceType": "adslPishgaman",
      "problemreviewResultdetails": "Test request"
    },
    "errorMessage": "ثبت درخواست با شکست مواجه شد."
  },
  {
    "file": "callSubjectsAction.ts",
    "name": "getAllCallSubject",
    "args": [
      "adslPishgaman",
      10
    ],
    "payload": {
      "serviceType": "adslPishgaman",
      "unit": 10
    },
    "errorMessage": "دریافت عناوین درخواست‌ها با شکست مواجه شد."
  },
  {
    "file": "activateReserveServiceAction.ts",
    "name": "activateReserveService",
    "args": [
      {
        "intUserID": 12209,
        "serviceType": "adslPishgaman",
        "oldServiceTypeID": 0,
        "newServiceTypeID": 0
      }
    ],
    "payload": {
      "intUserID": 12209,
      "serviceType": "adslPishgaman",
      "oldServiceTypeID": 0,
      "newServiceTypeID": 0
    },
    "errorMessage": "فعالسازی سرویس رزرو با شکست مواجه شد."
  },
  {
    "file": "activateReserveSparklerAction.ts",
    "name": "activateReserveSparkler",
    "args": [
      {
        "memberSparklerID": 10
      }
    ],
    "payload": {
      "memberSparklerID": 10
    },
    "errorMessage": "فعالسازی فشفشه رزرو با شکست مواجه شد."
  }
];

function loadAction(file, { response, error, fetchError = false } = {}) {
  const calls = [];
  const logs = [];
  const source = fs.readFileSync(path.join(root, "actions", file), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
    fileName: file,
  }).outputText;
  const actionModule = { exports: {} };
  const mocks = {
    "./callApi": {
      callCrmApi: async (operation, payload) => {
        calls.push({ operation, payload });
        if (error) throw error;
        return response;
      },
      isFetchError: () => fetchError,
    },
    "./errorLog": { errorLog: async (entry) => { logs.push(entry); } },
  };
  new Function("require", "module", "exports", compiled)(
    (name) => {
      assert.ok(name in mocks, "Unexpected action dependency: " + name);
      return mocks[name];
    },
    actionModule,
    actionModule.exports,
  );
  return { actions: actionModule.exports, calls, logs };
}

for (const fixture of cases) {
  test(fixture.name + ": sends the documented payload and returns CRM data", async () => {
    const loaded = loadAction(fixture.file, { response: { result: 1, response: { accepted: true } } });
    const result = await loaded.actions[fixture.name](...fixture.args);
    assert.deepEqual(loaded.calls, [{ operation: fixture.name, payload: fixture.payload }]);
    assert.deepEqual(result, { ok: true, data: { accepted: true } });
  });

  test(fixture.name + ": preserves a CRM rejection message", async () => {
    const loaded = loadAction(fixture.file, { response: { result: 0, message: "Rejected by CRM" } });
    assert.deepEqual(await loaded.actions[fixture.name](...fixture.args), { ok: false, message: "Rejected by CRM" });
  });

  test(fixture.name + ": logs transport failures and returns the project error", async () => {
    const loaded = loadAction(fixture.file, { error: new Error("offline"), fetchError: true });
    await assert.rejects(loaded.actions[fixture.name](...fixture.args), {
      message: "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
    });
    assert.equal(loaded.logs.length, 1);
    assert.ok(loaded.logs[0].source.endsWith("." + fixture.name));
  });

  test(fixture.name + ": handles unexpected failures", async () => {
    const loaded = loadAction(fixture.file, { error: new Error("unexpected") });
    await assert.rejects(loaded.actions[fixture.name](...fixture.args), { message: fixture.errorMessage });
    assert.equal(loaded.logs.length, 1);
  });
}

const invalid = [
  ["activateReserveServiceAction.ts", "activateReserveService", [{ intUserID: 12209, serviceType: "adslPishgaman", oldServiceTypeID: 0, newServiceTypeID: 1.5 }]],
  ["activateReserveServiceAction.ts", "activateReserveService", [{ intUserID: 0, serviceType: "adslPishgaman", oldServiceTypeID: 0, newServiceTypeID: 1 }]],
  ["activateReserveSparklerAction.ts", "activateReserveSparkler", [{ memberSparklerID: -1 }]],
  ["loginByIpAction.ts", "loginByIpAddress", [""]],
  ["validationDiscountCodeAction.ts", "validationDiscountCode", [{ ...cases.find((c) => c.name === "validationDiscountCode").payload, discountCode: "" }]],
  ["customerTicketAction.ts", "createCustomerTicketRequest", [{ ...cases.find((c) => c.name === "createCustomerTicketRequest").payload, problemreviewResultdetails: "" }]],
];

for (const [file, name, args] of invalid) {
  test(name + ": rejects invalid input without calling CRM: " + JSON.stringify(args), async () => {
    const loaded = loadAction(file);
    assert.equal((await loaded.actions[name](...args)).ok, false);
    assert.equal(loaded.calls.length, 0);
  });
}

function collectionOperations() {
  const collection = JSON.parse(fs.readFileSync(path.join(root, "actions/pwa-new.postman_collection.json"), "utf8"));
  const operations = new Set();
  const visit = (items) => {
    for (const item of items || []) {
      if (item.item) { visit(item.item); continue; }
      if (!item.request) continue;
      // Postman raw JSON bodies can contain comments, including the service-package example.
      const parsed = ts.parseConfigFileTextToJson(item.name, item.request.body?.raw || "{}");
      assert.equal(parsed.error, undefined, "Invalid request example: " + item.name);
      assert.equal(typeof parsed.config.operation, "string", "Missing operation: " + item.name);
      operations.add(parsed.config.operation);
    }
  };
  visit(collection.item);
  return operations;
}

function typescriptFiles(directory) {
  return fs.readdirSync(path.join(root, directory))
    .filter((file) => file.endsWith(".ts"))
    .map((file) => ts.createSourceFile(file, fs.readFileSync(path.join(root, directory, file), "utf8"), ts.ScriptTarget.Latest, true));
}

test("every Postman operation has a Server Action", () => {
  const exported = new Set();
  for (const source of typescriptFiles("actions")) {
    for (const node of source.statements) {
      if (ts.isFunctionDeclaration(node) && node.name && node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
        exported.add(node.name.text);
      }
    }
  }
  for (const operation of collectionOperations()) assert.ok(exported.has(operation), "Missing action: " + operation);
});

test("every Postman operation is imported by a hook", () => {
  const imported = new Set();
  for (const source of typescriptFiles("hooks")) {
    for (const node of source.statements) {
      if (!ts.isImportDeclaration(node) || !node.moduleSpecifier.text.startsWith("@/actions/")) continue;
      const bindings = node.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const item of bindings.elements) imported.add((item.propertyName || item.name).text);
      }
    }
  }
  for (const operation of collectionOperations()) assert.ok(imported.has(operation), "Missing hook: " + operation);
});
