import * as A from "@wbc-ui2/core";
import { excludeList as g, clone as y, generalVal as k, WBC as O } from "@wbc-ui2/core";
import { WBC as T } from "@wbc-ui2/core";
function B(t) {
  if (!t) return {};
  const e = t.$store || {}, a = t.$route || {}, n = t.$router, o = t && Object.getPrototypeOf(t) || {};
  return {
    // ── Ecosystem-global (same referents as the engine) ──
    _store: e,
    _router: n,
    _routes: n && n.options && n.options.routes ? Object.fromEntries(n.options.routes.map((i) => [i.name, i])) : {},
    _route: a,
    _routeParams: a.params || {},
    _lg: {
      lang: e.state && e.state.lg || "en",
      get: () => e.state && e.state.lg || "en",
      set: (i) => {
        t.$store && t.$store.commit("updateLang", i);
      }
    },
    _user: e.state && e.state.user,
    _loggedIn: e.state && e.state.loggedIn || !1,
    _userTier: "free",
    // ── Component context ──
    _props: t.$props || {},
    // `_data` is the resolved VIEW tree (viewComps), NOT the raw $data — view-data
    // functions read/mutate it as `_thiss._data.options…`, `_thiss._data.password…`, etc.
    _data: t.$data && t.$data.viewComps || t.viewComps || {},
    // `_state` is the REACTIVE view-local state from `_data.js` (in Vue's reactivity via
    // WBGC.data()). Read/mutate as `_thiss._state.loading = true` to trigger re-renders.
    // `_s` is an ergonomic shorthand alias for the SAME reactive object (same reference,
    // so `_thiss._s.count` and `_thiss._state.count` are interchangeable).
    _state: t.viewState || {},
    get _s() {
      return t.viewState || {};
    },
    // `_methods` are the view-local helpers from `_methods.js`, callable from any hook
    // (init0/init/tracker/…) as `_thiss._methods.foo(...)`.
    _methods: t.viewData_ && t.viewData_.methods || {},
    _meta: t.$data && t.$data.viewComps && t.$data.viewComps.options && t.$data.viewComps.options.meta || {},
    _proto: o,
    _vm: t,
    get _el() {
      return t.$el || null;
    },
    _ref: () => t.$refs && t.$refs.reference,
    _refs: t.$refs || {},
    // ── Browser context ──
    _cookies: { ...t.$cookies || {} },
    _moment: t.$moment,
    // ── Services (server interaction + reactivity) ──
    _queryData: (...i) => typeof t.queryData == "function" ? t.queryData(...i) : null,
    _aes: { enc: t.aesEnc, dec: t.aesDec },
    _validators: { ...t.validators || {} },
    _watch: (i, r, l) => t.$watch ? t.$watch(i, r, l) : null,
    // ── Dynamic-programming helpers (mirror WBC's itemAccessibility, curated for the
    //    WBGC loader). All `_`-prefixed; available to every jsDive function. ──
    _update: () => {
      t.key_ = (t.key_ || 0) + 1;
    },
    _emit: (i, r) => {
      t.$emit && t.$emit(i, r);
    },
    _alert: (...i) => typeof t.alert == "function" ? t.alert(...i) : void 0,
    _trigger: (i, ...r) => typeof t[i] == "function" ? t[i](...r) : void 0,
    _go: (i) => {
      n && i && a.path !== i && n.push(i);
    }
  };
}
const L = ["view", "viewData"];
function x(t, e, a) {
  let n = t;
  for (let o = 0; o < e.length - 1; o++) {
    const i = e[o];
    (typeof n[i] != "object" || n[i] === null) && (n[i] = {}), n = n[i];
  }
  n[e[e.length - 1]] = a;
}
function b(t, { skip: e = [] } = {}) {
  const a = {}, n = /* @__PURE__ */ new Set([...L, ...e]);
  for (const [o, i] of Object.entries(t || {})) {
    const r = String(o).split("/").pop() || "";
    if (!r.startsWith("_")) continue;
    const l = r.replace(/\.[^.]+$/, "").replace(/^_+/, "");
    if (!l) continue;
    const c = l.split("__").filter(Boolean);
    if (!c.length || n.has(c.join("."))) continue;
    const u = i && typeof i == "object" && "default" in i ? i.default : i;
    x(a, c, u);
  }
  return a;
}
function E(t) {
  var c, u, m, f, w;
  const { viewMeta: e = {}, $store: a, $router: n, jsAccessibility: o, viewComps: i } = t, r = (c = a == null ? void 0 : a.state) == null ? void 0 : c.lg;
  Object.entries(e).forEach(([s, p]) => {
    const v = t.objLang(p, r);
    let h = document.querySelector(`meta[name='${s}']`);
    h ? h.content = v : (h = document.createElement("meta"), h.name = s, h.content = v, document.head.appendChild(h));
  });
  const l = t.objLang(
    t.generalVal(((m = (u = n == null ? void 0 : n.currentRoute) == null ? void 0 : u.meta) == null ? void 0 : m.title) || "", o, r)
  );
  document.title.includes(l) || (document.title += " | " + l), (w = (f = i == null ? void 0 : i.options) == null ? void 0 : f.meta) != null && w.title && (document.title = t.objLang(i.options.meta.title, r));
}
function I(t) {
  var i;
  const { viewComps: e, $store: a } = t;
  if (!((i = e == null ? void 0 : e.options) != null && i.favIcon)) return;
  const n = t.objLang(e.options.favIcon, a.state.lg);
  let o = document.querySelector('link[rel="icon"]');
  o ? o.href = n : (o = document.createElement("link"), o.rel = "icon", o.href = n, document.head.appendChild(o));
}
function $(t, ...e) {
  e[0] === "+" ? t.alertObj.push(...e.slice(1)) : t.alertObj = e;
}
function S(t) {
  t.$store.state.propagation = [];
}
function M(t, e) {
  var l;
  const { viewComps: a, $store: n, jsAccessibility: o } = t, i = typeof ((l = a == null ? void 0 : a.options) == null ? void 0 : l.global) == "string" ? a.options.global : "", r = n.state.propagation || [];
  e.altKey ? (t.selectItemOptions = {
    class: "pa-5 ma-5",
    style: { backgroundColor: t.randomColor(), border: "10px dashed black" },
    attrs: {
      title: `LOADER ${r.length >= 1 ? "_parent " : "_el"}` + i + "===>" + JSON.stringify(a)
    }
  }, $(t, a), global._el = o, n.state.propagation = [...r, o], r.push(o), r.forEach((c, u) => {
    u === 0 ? global._el = c : global[`_parent${u}`] = c;
  }), global._els = r) : e.shiftKey && (n.state.propagation.forEach((c, u) => {
    delete global[`_parent${u}`];
  }), t.selectItemOptions = {}, delete global._el, delete global._els, n.state.propagation = []);
}
function P(t, e) {
  return String(e).split(".").reduce((a, n) => a != null ? a[n] : void 0, t);
}
const F = ["error", "lang", "val", "txt", "json", "blob", "text", "init", "encFn", "decFn", "resolved", "owners", "filter", "alert", "context"], W = Array.isArray(g) && g.length ? g.filter((t) => t !== "tracker" && t !== "on" && t !== "item-value" && t !== "item-text") : F;
function D(t = {}) {
  return {
    name: "WBGC",
    props: {
      viewData: { type: Object, default: () => null },
      // `modules` is an `import.meta.glob('./**/_*.js', { eager: true })` map authored
      // in the host's `_view.js`. When `viewData` is absent, WBGC assembles it from these
      // modules via assembleViewData — so `<WBGC :modules="…"/>` replaces the per-folder
      // `_viewData.js` boilerplate. `viewData` still wins when both are given (legacy path).
      modules: { type: Object, default: () => null },
      // Optional `params` injected into the assembled viewData (createView forwards
      // `$route.params` here). Named `viewParams` to avoid clashing with the `params`
      // instance field set in mounted() from `viewData_.params`.
      viewParams: { type: Object, default: () => null },
      loaderDive: { type: Boolean, default: () => !0 }
    },
    data() {
      const e = this.viewData ? y(this.viewData) : this.modules ? b(this.modules) : {};
      this.viewParams && (e.params = this.viewParams);
      const a = e && e.data ? typeof e.data == "function" ? e.data() : { ...e.data } : {};
      return {
        viewData_: e,
        viewState: a,
        viewComps: {},
        viewMeta: {},
        request: {},
        watchers: null,
        init0: null,
        init: null,
        tracker: null,
        viewOptions: null,
        finalAction: null,
        alertObj: [],
        key_: 0,
        selectItemOptions: {}
      };
    },
    render(e) {
      this.setMetaParams();
      let a = this.mainRender(this.viewComps, e);
      return e("div", {
        ...this.selectItemOptions || {},
        on: { contextmenu: this.handleMouseContextmenu, mousedown: this.handleMouseDown }
      }, [a]);
    },
    updated() {
      typeof (this == null ? void 0 : this.tracker) == "function" && this.tracker(this.jsAccessibility);
    },
    computed: {
      ...(t == null ? void 0 : t.computed) || {},
      // The ONLY dynamic-programming surface WBGC exposes — the `_this` jsAccessibility.
      // WBGC resolves the FIRST arrow of every viewComps function against this; a curried
      // inner arrow is left untouched for WBC, which resolves it against its OWN
      // `itemAccessibility` (the second level, e.g. `that?.store`). `itemAccessibility` is
      // 100% WBC's concern and intentionally does NOT live here. See createJsAccessibility.
      jsAccessibility() {
        return B(this);
      },
      compKey() {
        var e;
        return `key-view-${this.$store.state.lg}-${this.key_}-${(e = this == null ? void 0 : this.$route) == null ? void 0 : e.params}`;
      }
    },
    methods: {
      alert(...e) {
        $(this, ...e);
      },
      handleMouseDown(e) {
        S(this);
      },
      handleMouseContextmenu(e) {
        M(this, e);
      },
      setMetaParams() {
        E(this);
      },
      mainRender(e, a) {
        const n = this.$store && this.$store.state ? this.$store.state.lg : "en";
        return a("WBC", { key: `wbgc-view-${n}-${this.key_}`, props: { item: e } });
      }
    },
    watch: {},
    components: { ...(t == null ? void 0 : t.components) || {} },
    vuetify: t.vuetify,
    router: t.router,
    store: t.store,
    mounted() {
      var e, a, n, o, i, r;
      this.params = (e = this.viewData_) == null ? void 0 : e.params, this.finalAction = (a = this.viewData_) == null ? void 0 : a.finalAction, this.request = (n = this.viewData_) == null ? void 0 : n.request, this.viewOptions = (o = this.viewData_) == null ? void 0 : o.viewOptions, this.init = (i = this.viewData_) == null ? void 0 : i.init, typeof this.init == "function" && this.init(this.jsAccessibility), this.tracker = (r = this.viewData_) == null ? void 0 : r.tracker;
    },
    beforeDestroy() {
      typeof this.finalAction == "function" && this.finalAction(this.jsAccessibility);
    },
    created() {
      var i, r, l, c, u, m, f, w;
      this.viewData_ || (this.viewData_ = this.viewData ? y(this.viewData) : this.modules ? b(this.modules) : {}, this.viewParams && (this.viewData_.params = this.viewParams)), this.viewComps = (i = this.viewData_) == null ? void 0 : i.viewComps, this.init0 = (r = this.viewData_) == null ? void 0 : r.init0, typeof this.init0 == "function" && this.init0(this.jsAccessibility), ((l = this.viewComps) == null ? void 0 : l.jsDive) == !0 && (this.viewComps = k(y(this.viewComps), this.jsAccessibility, this.lg, W)), this.watchers = (c = this.viewData_) == null ? void 0 : c.watchers;
      const e = navigator.language.split("-")[0];
      let a = ["en", "fr", "ar"], n = (u = this == null ? void 0 : this.$cookies) != null && u.get ? this.$cookies.get("lg") : "en", o = a.includes(n) ? n : e;
      this.$store.commit("updateLang", o), this.viewMeta = (f = (m = this.viewComps) == null ? void 0 : m.options) == null ? void 0 : f.meta, (w = this.viewComps) != null && w.options && (this.viewComps.options.ref = "reference", this.viewComps.ref = () => {
        var s;
        return (s = this == null ? void 0 : this.$refs) == null ? void 0 : s.reference;
      }, this.viewComps.asChild = () => this.jsAccessibility), I(this);
      for (let s of (this == null ? void 0 : this.watchers) || []) {
        if (!Array.isArray(s) || s.length < 2 || !((s == null ? void 0 : s[0]) instanceof Function)) continue;
        let p, v = (s == null ? void 0 : s[1]) || [], h = (d, j) => v(this.jsAccessibility, d, j);
        (s == null ? void 0 : s[0]) instanceof Function ? p = () => s[0](this.jsAccessibility) : typeof (s == null ? void 0 : s[0]) == "string" ? p = "jsAccessibility." + s[0] : Array.isArray(s == null ? void 0 : s[0]) && (p = () => s[0].map((d) => {
          if (d instanceof Function) return d(this.jsAccessibility);
          if (typeof d == "string") return P(this.jsAccessibility, d);
        })), this.$watch(p, h, ...s.slice(2));
      }
    }
  };
}
const C = D();
function q({ name: t, modules: e, viewData: a }) {
  return {
    name: t || "AnonymousView",
    props: {
      params: { type: Object, default: () => null }
    },
    data() {
      var n;
      return {
        params_: (this == null ? void 0 : this.params) || ((n = this.$route) == null ? void 0 : n.params)
      };
    },
    render(n) {
      return n("WBGC", {
        props: {
          viewData: a || null,
          modules: e || null,
          viewParams: this.params_
        }
      });
    }
  };
}
const G = (t) => t && typeof t.install == "function" && t.install || t && t.default && typeof t.default.install == "function" && t.default.install || t && typeof t.default == "function" && t.default || null, _ = function(t, e = {}) {
  if (!_.installed) {
    _.installed = !0;
    try {
      const a = G(A);
      a ? a(t, e) : console.error("[WBJS] @wbc-ui2/core install not found — WBC unavailable."), t.component("WBGC", t.extend(D(e))), typeof global < "u" && (global.WBGC = C);
    } catch (a) {
      console.error("[WBJS] Installation FAILED:", a);
    }
  }
};
typeof window < "u" && window.Vue && _(window.Vue);
const R = { install: _, WBGC: C, WBC: O, assembleViewData: b, createView: q };
export {
  T as WBC,
  C as WBGC,
  b as assembleViewData,
  q as createView,
  R as default,
  _ as install
};
