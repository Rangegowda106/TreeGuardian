(function () {
  "use strict";

  const KEYS = {
    trees: "treeGuardian.trees",
    profile: "treeGuardian.profile",
    reminders: "treeGuardian.reminders",
    theme: "treeGuardian.theme",
    activity: "treeGuardian.activity"
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.error("Could not read LocalStorage:", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Could not save to LocalStorage:", error);
      return false;
    }
  }

  const Storage = {
    keys: KEYS,
    getTrees() { return read(KEYS.trees, []); },
    saveTrees(trees) { return write(KEYS.trees, trees); },
    getProfile() { return read(KEYS.profile, { fullName: "Tree Guardian", email: "", phone: "", organization: "", photo: "" }); },
    saveProfile(profile) { return write(KEYS.profile, profile); },
    getReminders() { return read(KEYS.reminders, []); },
    saveReminders(reminders) { return write(KEYS.reminders, reminders); },
    getActivity() { return read(KEYS.activity, []); },
    saveActivity(activity) { return write(KEYS.activity, activity); },
    addActivity(type, text, treeId) {
      const activity = this.getActivity();
      activity.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), type, text, treeId, createdAt: new Date().toISOString() });
      this.saveActivity(activity.slice(0, 100));
    },
    generateTreeId() {
      const date = new Date();
      const stamp = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,"0")}${String(date.getDate()).padStart(2,"0")}`;
      const random = Math.random().toString(36).slice(2, 7).toUpperCase();
      return `TG-${stamp}-${random}`;
    },
    createTree(data) {
      const trees = this.getTrees();
      const tree = {
        id: data.id || this.generateTreeId(),
        name: data.name.trim(),
        species: data.species.trim(),
        plantingDate: data.plantingDate,
        location: data.location.trim(),
        latitude: data.latitude === "" ? null : Number(data.latitude),
        longitude: data.longitude === "" ? null : Number(data.longitude),
        description: data.description.trim(),
        image: data.image || "",
        health: data.health,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        healthHistory: [],
        maintenance: []
      };
      trees.push(tree);
      this.saveTrees(trees);
      this.addActivity("tree", `${tree.name} was registered`, tree.id);
      return tree;
    },
    getTree(id) { return this.getTrees().find(tree => tree.id === id) || null; },
    updateTree(id, updates) {
      const trees = this.getTrees();
      const index = trees.findIndex(tree => tree.id === id);
      if (index < 0) return null;
      trees[index] = { ...trees[index], ...updates, updatedAt: new Date().toISOString() };
      this.saveTrees(trees);
      this.addActivity("edit", `${trees[index].name} details were updated`, id);
      return trees[index];
    },
    deleteTree(id) {
      const trees = this.getTrees();
      const tree = trees.find(item => item.id === id);
      const next = trees.filter(item => item.id !== id);
      this.saveTrees(next);
      if (tree) this.addActivity("delete", `${tree.name} was deleted`, id);
      return Boolean(tree);
    },
    addHealthReport(treeId, report) {
      const tree = this.getTree(treeId);
      if (!tree) return null;
      const entry = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        ...report,
        createdAt: new Date().toISOString()
      };
      tree.healthHistory.unshift(entry);
      tree.health = report.status;
      tree.updatedAt = new Date().toISOString();
      const trees = this.getTrees();
      const index = trees.findIndex(item => item.id === treeId);
      trees[index] = tree;
      this.saveTrees(trees);
      this.addActivity("health", `${tree.name} health was updated to ${report.status}`, treeId);
      return entry;
    },
    addMaintenance(treeId, record) {
      const tree = this.getTree(treeId);
      if (!tree) return null;
      tree.maintenance.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...record, createdAt: new Date().toISOString() });
      const trees = this.getTrees();
      const index = trees.findIndex(item => item.id === treeId);
      trees[index] = tree;
      this.saveTrees(trees);
      return tree;
    }
  };

  window.TreeStorage = Storage;
})();
