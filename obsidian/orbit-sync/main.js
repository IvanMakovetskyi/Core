const { Plugin, Notice, requestUrl } = require("obsidian");

const commands = {
  tasks: "Sync tasks",
  notes: "Sync notes",
  habits: "Import habits",
};
const endpoint = "http://127.0.0.1:8741/sync";

module.exports = class OrbitSync extends Plugin {
  async onload() {
    this.auto = (await this.loadData()) || {};
    this.active = new Set();
    for (const [key, name] of Object.entries(commands)) {
      this.addCommand({ id: key, name, callback: () => this.sync(key) });
      this.addCommand({
        id: "toggle-" + key,
        name: "Toggle automatic " + key + " sync",
        callback: async () => {
          this.auto[key] = !this.auto[key];
          await this.saveData(this.auto);
          new Notice(
            "ORBIT · " +
              key +
              (this.auto[key] ? " every 2 minutes" : " manual only"),
          );
        },
      });
    }
    this.registerInterval(
      window.setInterval(async () => {
        for (const key of Object.keys(commands)) {
          if (this.auto[key]) await this.sync(key, true);
        }
      }, 120000),
    );
  }

  async sync(key, quiet = false) {
    if (this.active.has(key)) return;
    this.active.add(key);
    try {
      const headers = { "X-Orbit": "1" };
      const status = (await requestUrl({ url: endpoint, headers })).json;
      if (!status.available || status.name !== this.app.vault.getName()) {
        new Notice("ORBIT · Check the server vault path.");
        return;
      }
      const result = (
        await requestUrl({ url: endpoint + "/" + key, headers, method: "POST" })
      ).json;
      if (!quiet || result.pulled || result.pushed || result.conflicts.length) {
        new Notice(
          "ORBIT · " +
            key +
            " · " +
            result.pulled +
            " in · " +
            result.pushed +
            " out · " +
            result.conflicts.length +
            " skipped" +
            (result.conflicts.length
              ? ". See ORBIT integration settings."
              : ""),
        );
      }
    } catch {
      if (!quiet)
        new Notice("ORBIT · Check the local server and vault permissions.");
    } finally {
      this.active.delete(key);
    }
  }
};
