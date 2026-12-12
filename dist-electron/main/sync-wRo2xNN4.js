import { fileURLToPath as e } from "node:url";
import t from "node:path";
var n = e(import.meta.url), r = t.dirname(n);
globalThis.__filename = n, globalThis.__dirname = r;
//#region ../ADV Manager/node_modules/csv-stringify/lib/utils/get.js
var i = 46, a = /\\(\\)?/g, o = RegExp("[^.[\\]]+|\\[(?:([^\"'][^[]*)|([\"'])((?:(?!\\2)[^\\\\]|\\\\.)*?)\\2)\\]|(?=(?:\\.|\\[\\])(?:\\.|\\[\\]|$))", "g"), s = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, c = /^\w*$/, l = function(e) {
	return Object.prototype.toString.call(e);
}, u = function(e) {
	let t = typeof e;
	return t === "symbol" || t === "object" && e && l(e) === "[object Symbol]";
}, d = function(e, t) {
	if (Array.isArray(e)) return !1;
	let n = typeof e;
	return n === "number" || n === "symbol" || n === "boolean" || !e || u(e) ? !0 : c.test(e) || !s.test(e) || t != null && e in Object(t);
}, f = function(e) {
	let t = [];
	return e.charCodeAt(0) === i && t.push(""), e.replace(o, function(e, n, r, i) {
		let o = e;
		r ? o = i.replace(a, "$1") : n && (o = n.trim()), t.push(o);
	}), t;
}, p = function(e, t) {
	return Array.isArray(e) ? e : d(e, t) ? [e] : f(e);
}, m = function(e) {
	if (typeof e == "string" || u(e)) return e;
	let t = `${e}`;
	return t == "0" && 1 / e == -Infinity ? "-0" : t;
}, h = function(e, t) {
	t = p(t, e);
	let n = 0, r = t.length;
	for (; e != null && n < r;) e = e[m(t[n++])];
	return n && n === r ? e : void 0;
}, g = function(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}, _ = function(e) {
	if (e == null) return [void 0, void 0];
	if (typeof e != "object") return [Error("Invalid option \"columns\": expect an array or an object")];
	if (Array.isArray(e)) {
		let t = [];
		for (let n of e) if (typeof n == "string") t.push({
			key: n,
			header: n
		});
		else if (typeof n == "object" && n && !Array.isArray(n)) {
			if (!n.key) return [Error("Invalid column definition: property \"key\" is required")];
			n.header === void 0 && (n.header = n.key), t.push(n);
		} else return [Error("Invalid column definition: expect a string or an object")];
		e = t;
	} else {
		let t = [];
		for (let n in e) t.push({
			key: n,
			header: e[n]
		});
		e = t;
	}
	return [void 0, e];
}, v = class e extends Error {
	constructor(t, n, ...r) {
		Array.isArray(n) && (n = n.join(" ")), super(n), Error.captureStackTrace !== void 0 && Error.captureStackTrace(this, e), this.code = t;
		for (let e of r) for (let t in e) {
			let n = e[t];
			this[t] = Buffer.isBuffer(n) ? n.toString() : n == null ? n : JSON.parse(JSON.stringify(n));
		}
	}
}, y = function(e) {
	return e.replace(/([A-Z])/g, function(e, t) {
		return "_" + t.toLowerCase();
	});
}, b = function(e) {
	let t = {};
	for (let n in e) t[y(n)] = e[n];
	if (t.bom === void 0 || t.bom === null || t.bom === !1) t.bom = !1;
	else if (t.bom !== !0) return [new v("CSV_OPTION_BOOLEAN_INVALID_TYPE", ["option `bom` is optional and must be a boolean value,", `got ${JSON.stringify(t.bom)}`])];
	if (t.delimiter === void 0 || t.delimiter === null) t.delimiter = ",";
	else if (Buffer.isBuffer(t.delimiter)) t.delimiter = t.delimiter.toString();
	else if (typeof t.delimiter != "string") return [new v("CSV_OPTION_DELIMITER_INVALID_TYPE", ["option `delimiter` must be a buffer or a string,", `got ${JSON.stringify(t.delimiter)}`])];
	if (t.quote === void 0 || t.quote === null) t.quote = "\"";
	else if (t.quote === !0) t.quote = "\"";
	else if (t.quote === !1) t.quote = "";
	else if (Buffer.isBuffer(t.quote)) t.quote = t.quote.toString();
	else if (typeof t.quote != "string") return [new v("CSV_OPTION_QUOTE_INVALID_TYPE", ["option `quote` must be a boolean, a buffer or a string,", `got ${JSON.stringify(t.quote)}`])];
	if ((t.quoted === void 0 || t.quoted === null) && (t.quoted = !1), t.escape_formulas === void 0 || t.escape_formulas === null) t.escape_formulas = !1;
	else if (typeof t.escape_formulas != "boolean") return [new v("CSV_OPTION_ESCAPE_FORMULAS_INVALID_TYPE", ["option `escape_formulas` must be a boolean,", `got ${JSON.stringify(t.escape_formulas)}`])];
	if ((t.quoted_empty === void 0 || t.quoted_empty === null) && (t.quoted_empty = void 0), t.quoted_match === void 0 || t.quoted_match === null || t.quoted_match === !1 ? t.quoted_match = null : Array.isArray(t.quoted_match) || (t.quoted_match = [t.quoted_match]), t.quoted_match) for (let e of t.quoted_match) {
		let n = typeof e == "string", r = e instanceof RegExp;
		if (!n && !r) return [new v("CSV_OPTION_QUOTED_MATCH", ["option `quoted_match` must be a string or a regex,", `got ${JSON.stringify(t.quoted_match)}`])];
	}
	if ((t.quoted_string === void 0 || t.quoted_string === null) && (t.quoted_string = !1), (t.eof === void 0 || t.eof === null) && (t.eof = !0), t.escape === void 0 || t.escape === null) t.escape = "\"";
	else if (Buffer.isBuffer(t.escape)) t.escape = t.escape.toString();
	else if (typeof t.escape != "string") return [Error(`Invalid Option: escape must be a buffer or a string, got ${JSON.stringify(t.escape)}`)];
	if (t.escape.length > 1) return [Error(`Invalid Option: escape must be one character, got ${t.escape.length} characters`)];
	if (t.header === void 0 || t.header === null || t.header === !1) t.header = !1;
	else if (t.header !== !0) throw new v("CSV_INVALID_OPTION_HEADER", ["option `header` is expected to be a boolean,", `got ${JSON.stringify(t.header)}`], t);
	if (t.header_as_comment === void 0 || t.header_as_comment === null || t.header_as_comment === !1) t.header_as_comment = !1;
	else if (t.header_as_comment === !0) t.header_as_comment = "#";
	else if (Buffer.isBuffer(t.header_as_comment)) t.header_as_comment = t.header_as_comment.toString();
	else if (typeof t.header_as_comment != "string") throw new v("CSV_INVALID_OPTION_HEADER_AS_COMMENT", ["option `header_as_comment` must be a boolean, a string or a buffer,", `got ${JSON.stringify(t.header_as_comment)}`], t);
	let [n, r] = _(t.columns);
	if (n !== void 0) return [n];
	if (t.columns = r, (t.quoted === void 0 || t.quoted === null) && (t.quoted = !1), (t.cast === void 0 || t.cast === null) && (t.cast = {}), (t.cast.bigint === void 0 || t.cast.bigint === null) && (t.cast.bigint = (e) => "" + e), (t.cast.boolean === void 0 || t.cast.boolean === null) && (t.cast.boolean = (e) => e ? "1" : ""), (t.cast.date === void 0 || t.cast.date === null) && (t.cast.date = (e) => "" + e.getTime()), (t.cast.number === void 0 || t.cast.number === null) && (t.cast.number = (e) => "" + e), (t.cast.object === void 0 || t.cast.object === null) && (t.cast.object = (e) => JSON.stringify(e)), (t.cast.string === void 0 || t.cast.string === null) && (t.cast.string = function(e) {
		return e;
	}), t.on_record !== void 0 && typeof t.on_record != "function") return [Error("Invalid Option: \"on_record\" must be a function.")];
	if (t.record_delimiter === void 0 || t.record_delimiter === null) t.record_delimiter = "\n";
	else if (Buffer.isBuffer(t.record_delimiter)) t.record_delimiter = t.record_delimiter.toString();
	else if (typeof t.record_delimiter != "string") return [Error(`Invalid Option: record_delimiter must be a buffer or a string, got ${JSON.stringify(t.record_delimiter)}`)];
	switch (t.record_delimiter) {
		case "unix":
			t.record_delimiter = "\n";
			break;
		case "mac":
			t.record_delimiter = "\r";
			break;
		case "windows":
			t.record_delimiter = "\r\n";
			break;
		case "ascii":
			t.record_delimiter = "";
			break;
		case "unicode": t.record_delimiter = "\u2028";
	}
	return [void 0, t];
}, x = Buffer.from([
	239,
	187,
	191
]), S = function(e, t) {
	return t.length !== 0 && (e.indexOf(t) !== -1 || t.length > 1 && (e + t).indexOf(t) < e.length);
}, C = function(e, t) {
	return t ? t.some((t) => typeof t == "string" ? e.indexOf(t) !== -1 : e.search(t) !== -1) : !1;
}, w = function(e, t, n) {
	return {
		options: e,
		state: t,
		info: n,
		__transform: function(e, t) {
			if (!Array.isArray(e) && typeof e != "object") return Error(`Invalid Record: expect an array or an object, got ${JSON.stringify(e)}`);
			if (this.info.records === 0) {
				if (Array.isArray(e)) {
					if (this.options.header === !0 && this.options.columns === void 0) return Error("Undiscoverable Columns: header option requires column option or object records");
				} else if (this.options.columns === void 0) {
					let [t, n] = _(Object.keys(e));
					if (t) return;
					this.options.columns = n;
				}
			}
			if (this.info.records === 0) {
				this.bom(t);
				let e = this.headers(t);
				if (e) return e;
			}
			try {
				this.options.on_record && this.options.on_record(e, this.info.records);
			} catch (e) {
				return e;
			}
			let n, r;
			if (this.options.eof) {
				if ([n, r] = this.stringify(e), n) return n;
				if (r === void 0) return;
				r += this.options.record_delimiter;
			} else {
				if ([n, r] = this.stringify(e), n) return n;
				if (r === void 0) return;
				(this.options.header || this.info.records) && (r = this.options.record_delimiter + r);
			}
			this.info.records++, t(r);
		},
		stringify: function(e, t = !1) {
			if (typeof e != "object") return [void 0, e];
			let { columns: n } = this.options, r = [];
			if (Array.isArray(e)) {
				n && e.splice(n.length);
				for (let n = 0; n < e.length; n++) {
					let i = e[n], [a, o] = this.__cast(i, {
						index: n,
						column: n,
						records: this.info.records,
						header: t
					});
					if (a) return [a];
					r[n] = [o, i];
				}
			} else for (let i = 0; i < n.length; i++) {
				let a = h(e, n[i].key), [o, s] = this.__cast(a, {
					index: i,
					column: n[i].key,
					records: this.info.records,
					header: t
				});
				if (o) return [o];
				r[i] = [s, a];
			}
			let i = "";
			for (let e = 0; e < r.length; e++) {
				let t, n, [a, o] = r[e];
				if (typeof a == "string") t = this.options;
				else if (g(a)) {
					if (t = a, a = t.value, delete t.value, typeof a != "string" && a != null && n) return [Error(`Invalid Casting Value: returned value must return a string, null or undefined, got ${JSON.stringify(a)}`)];
					if (t = {
						...this.options,
						...t
					}, [n, t] = b(t), n !== void 0) return [n];
				} else if (a == null) t = this.options;
				else return [Error(`Invalid Casting Value: returned value must return a string, an object, null or undefined, got ${JSON.stringify(a)}`)];
				let { delimiter: s, escape: c, quote: l, quoted: u, quoted_empty: d, quoted_string: f, quoted_match: p, record_delimiter: m, escape_formulas: h } = t;
				if (a === "" && o === "") (C(a, p) || !0 === d || !0 === f && !1 !== d) === !0 && (a = l + a + l), i += a;
				else if (a) {
					if (typeof a != "string") return [Error(`Formatter must return a string, null or undefined, got ${JSON.stringify(a)}`)];
					let e = S(a, s), t = l !== "" && a.indexOf(l) >= 0, n = a.indexOf(c) >= 0 && c !== l, r = S(a, m), d = f && typeof o == "string", g = C(a, p);
					if (h) switch (a[0]) {
						case "=":
						case "+":
						case "-":
						case "@":
						case "	":
						case "\r":
						case "＝":
						case "＋":
						case "－":
						case "＠": a = `'${a}`;
					}
					let _ = t === !0 || e || r || u || d || g;
					_ === !0 && n === !0 && (a = a.replaceAll(c, () => c + c)), t === !0 && (a = a.replaceAll(l, () => c + l)), _ === !0 && (a = l + a + l), i += a;
				} else (d === !0 || o === "" && f === !0 && d !== !1) && (i += l + l);
				e !== r.length - 1 && (i += s);
			}
			return [void 0, i];
		},
		bom: function(e) {
			this.options.bom === !0 && e(x);
		},
		headers: function(e) {
			if (this.options.header === !1 || this.options.columns === void 0) return;
			let t, n = this.options.columns.map((e) => e.header);
			if (this.options.eof ? ([t, n] = this.stringify(n, !0), n += this.options.record_delimiter) : [t, n] = this.stringify(n), t) return t;
			this.options.header_as_comment && (n = this.options.header_as_comment + " " + n), e(n);
		},
		__cast: function(e, t) {
			let n = typeof e;
			try {
				return n === "string" ? [void 0, this.options.cast.string(e, t)] : n === "bigint" ? [void 0, this.options.cast.bigint(e, t)] : n === "number" ? [void 0, this.options.cast.number(e, t)] : n === "boolean" ? [void 0, this.options.cast.boolean(e, t)] : e instanceof Date ? [void 0, this.options.cast.date(e, t)] : n === "object" && e !== null ? [void 0, this.options.cast.object(e, t)] : e === null && this.options.cast.null !== void 0 ? [void 0, this.options.cast.null(e, t)] : e === void 0 && this.options.cast.undefined !== void 0 ? [void 0, this.options.cast.undefined(e, t)] : [void 0, e];
			} catch (e) {
				return [e];
			}
		}
	};
}, T = function(e, t = {}) {
	let n = [], [r, i] = b(t);
	if (r !== void 0) throw r;
	let a = w(i, { stop: !1 }, { records: 0 });
	for (let t of e) {
		let e = a.__transform(t, function(e) {
			n.push(e);
		});
		if (e !== void 0) throw e;
	}
	if (n.length === 0) {
		a.bom((e) => {
			n.push(e);
		});
		let e = a.headers((e) => {
			n.push(e);
		});
		if (e !== void 0) throw e;
	}
	return n.join("");
};
//#endregion
export { T as stringify };
