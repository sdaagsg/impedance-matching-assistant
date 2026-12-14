
			'use strict';

			const $ = (id) => document.getElementById(id);
			const JLC_STACKUPS = [{"name":"JLC04161H-3313A","thicknessMm":1.6,"layerCount":4,"h1Mm":0.2064,"er1":4.1,"h2Mm":1.065,"er2":4.38,"h3Mm":0.2064,"er3":4.1,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628A","thicknessMm":1.6,"layerCount":4,"h1Mm":0.2944,"er1":4.273,"h2Mm":0.865,"er2":4.55,"h3Mm":0.2944,"er3":4.273,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628B","thicknessMm":1.6,"layerCount":4,"h1Mm":0.5524,"er1":4.349,"h2Mm":0.4,"er2":4.36,"h3Mm":0.5524,"er3":4.349,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628C","thicknessMm":1.6,"layerCount":4,"h1Mm":0.6464,"er1":4.4,"h2Mm":0.15,"er2":4.36,"h3Mm":0.6464,"er3":4.4,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628E","thicknessMm":1.6,"layerCount":4,"h1Mm":0.4284,"er1":4.4,"h2Mm":0.6,"er2":4.36,"h3Mm":0.4284,"er3":4.4,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628F","thicknessMm":1.6,"layerCount":4,"h1Mm":0.6464,"er1":4.4,"h2Mm":0.25,"er2":4.23,"h3Mm":0.6464,"er3":4.4,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628G","thicknessMm":1.6,"layerCount":4,"h1Mm":0.5124,"er1":4.327,"h2Mm":0.5,"er2":4.48,"h3Mm":0.5124,"er3":4.327,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-2116A","thicknessMm":1.6,"layerCount":4,"h1Mm":0.4584,"er1":4.274,"h2Mm":0.6,"er2":4.36,"h3Mm":0.4584,"er3":4.274,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-2116B","thicknessMm":1.6,"layerCount":4,"h1Mm":0.3344,"er1":4.311,"h2Mm":0.865,"er2":4.55,"h3Mm":0.3344,"er3":4.311,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-2116C","thicknessMm":1.6,"layerCount":4,"h1Mm":0.2004,"er1":4.065,"h2Mm":1.065,"er2":4.38,"h3Mm":0.2004,"er3":4.065,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-2116","thicknessMm":1.6,"layerCount":4,"h1Mm":0.1164,"er1":4.16,"h2Mm":1.265,"er2":4.42,"h3Mm":0.1164,"er3":4.16,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-2116D","thicknessMm":1.6,"layerCount":4,"h1Mm":0.3344,"er1":4.311,"h2Mm":0.7,"er2":4.53,"h3Mm":0.3344,"er3":4.311,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-2116E","thicknessMm":1.6,"layerCount":4,"h1Mm":0.2404,"er1":4.16,"h2Mm":0.865,"er2":4.55,"h3Mm":0.2404,"er3":4.16,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-1080","thicknessMm":1.6,"layerCount":4,"h1Mm":0.0764,"er1":3.91,"h2Mm":1.265,"er2":4.42,"h3Mm":0.0764,"er3":3.91,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-1080A","thicknessMm":1.6,"layerCount":4,"h1Mm":0.1604,"er1":3.91,"h2Mm":1.065,"er2":4.38,"h3Mm":0.1604,"er3":3.91,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-1080B","thicknessMm":1.6,"layerCount":4,"h1Mm":0.2444,"er1":3.91,"h2Mm":1.065,"er2":4.38,"h3Mm":0.2444,"er3":3.91,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-1080C","thicknessMm":1.6,"layerCount":4,"h1Mm":0.1604,"er1":3.91,"h2Mm":1.265,"er2":4.42,"h3Mm":0.1604,"er3":3.91,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-3313","thicknessMm":1.6,"layerCount":4,"h1Mm":0.0994,"er1":4.1,"h2Mm":1.265,"er2":4.42,"h3Mm":0.0994,"er3":4.1,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC04161H-7628","thicknessMm":1.6,"layerCount":4,"h1Mm":0.2104,"er1":4.4,"h2Mm":1.065,"er2":4.38,"h3Mm":0.2104,"er3":4.4,"copperOuterMm":0.035,"copperInnerMm":0.0152},{"name":"JLC06161H-3313","thicknessMm":1.6,"layerCount":6,"h1Mm":0.0994,"er1":4.1,"h2Mm":0.55,"er2":4.6,"h3Mm":0.1088,"er3":4.16,"copperOuterMm":0.035,"copperInnerMm":0.0152,"h4Mm":0.55,"er4":4.6,"h5Mm":0.0994,"er5":4.1}];

			const state = {
				nets: [],
				lines: [],
				rawPairs: [],
				vias: [],
				viaByNet: new Map(),
				layerInfo: new Map(),
				boardThicknessMil: 63,
				pairs: [],
				selected: null,
				ruleWidth: 6,
				ruleGap: 6,
				ruleLoaded: false,
				busy: false,
				scannedAt: null,
				highlighted: [],
				manual: null,
			};

			const INTERFACES = [
				{ re: /THUNDERBOLT|(^|[_\-.])TB(?:3|4)([_\-.]|$)/i, label: 'Thunderbolt 3/4', ohm: 90, group: 'USB / Thunderbolt', standard: 'Thunderbolt 3 差分 90Ω±5%' },
				{ re: /USB.?4|USB4/i, label: 'USB4', ohm: 85, group: 'USB / Thunderbolt', standard: 'USB4 差分 85Ω±7%' },
				{ re: /USB.?3|USB3|SSUSB|SSTX|SSRX/i, label: 'USB 3.2', ohm: 90, group: 'USB / Thunderbolt', standard: 'USB 3.2 差分 90Ω±10%' },
				{ re: /USB.?2|USB2|USB_DP|USB_DM|USB_D\+|USB_D-/i, label: 'USB 2.0', ohm: 90, group: 'USB / Thunderbolt', standard: 'USB 2.0 差分 90Ω' },
				{ re: /PCIE.?5|GEN.?5/i, label: 'PCIe 5.0', ohm: 85, group: '存储 / 高速总线', standard: 'PCIe CEM 5.0 目标 85Ω（范围 72.5–97.5Ω）' },
				{ re: /PCIE.?4|GEN.?4/i, label: 'PCIe 4.0', ohm: 85, group: '存储 / 高速总线', standard: 'PCIe CEM 4.0 目标 85Ω（范围 72.5–97.5Ω）' },
				{ re: /PCIE|PCIe|GEN.?[1-3]/i, label: 'PCIe', ohm: 85, group: '存储 / 高速总线', standard: 'PCIe CEM 目标 85Ω' },
				{ re: /SATA|SAS/i, label: 'SATA / SAS', ohm: 100, group: '存储 / 高速总线', standard: 'SATA 差分 100Ω' },
				{ re: /HDMI/i, label: 'HDMI', ohm: 100, group: '显示 / 摄像头', standard: 'HDMI TMDS/FRL 差分 100Ω±10%' },
				{ re: /DISPLAYPORT|EDP/i, label: 'DisplayPort / eDP', ohm: 100, group: '显示 / 摄像头', standard: 'DisplayPort 差分 100Ω' },
				{ re: /MIPI|CSI|DSI/i, label: 'MIPI D-PHY', ohm: 100, group: '显示 / 摄像头', standard: 'MIPI D-PHY 目标 100Ω（范围 80–125Ω）' },
				{ re: /LVDS/i, label: 'LVDS', ohm: 100, group: '显示 / 摄像头', standard: 'LVDS 差分 100Ω' },
				{ re: /DDR5|LPDDR5/i, label: 'DDR5', ohm: 80, group: '内存', standard: 'DDR5 CLK/DQS 约 80Ω（以控制器/DRAM 手册为准）' },
				{ re: /DDR[234]|LPDDR[234]/i, label: 'DDR2/3/4', ohm: 100, group: '内存', standard: 'DDR2/3/4 差分 100Ω' },
				{ re: /ETH|ENET|RJ45|MDI|1000BASE|SGMII|RGMII/i, label: '以太网', ohm: 100, group: '网络', standard: '以太网 MDI 差分 100Ω' },
				{ re: /SFP|QSFP|CFP/i, label: 'SFP / QSFP', ohm: 100, group: '网络', standard: 'SFP/QSFP 高速通道 100Ω' },
				{ re: /CAN/i, label: 'CAN', ohm: 120, group: '工业总线', standard: 'CAN 总线 120Ω' },
				{ re: /RS485|RS422/i, label: 'RS485 / RS422', ohm: 120, group: '工业总线', standard: 'RS-485/RS-422 120Ω' },
				{ re: /JESD204/i, label: 'JESD204B', ohm: 100, group: '存储 / 高速总线', standard: 'JESD204B 差分 100Ω' },
			];

			const GROUP_ORDER = ['USB / Thunderbolt', '显示 / 摄像头', '存储 / 高速总线', '网络', '内存', '工业总线', '通用 / 未识别'];

			const POWER_GROUND =
				/^(GND|AGND|DGND|PGND|EGND|SGND|GNDPWR|VCC|VDD|VSS|VBUS|VIN|VOUT|VBAT|VREF|3V3|5V|12V|24V|48V|1V8|1V2|2V5|3V0)([_\-.].*|\d.*)?$/i;

			function escapeHtml(value) {
				return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
			}

			function toast(message) {
				const el = $('toast');
				el.textContent = message;
				el.classList.add('show');
				clearTimeout(toast._timer);
				toast._timer = setTimeout(() => el.classList.remove('show'), 2800);
			}

			function setBusy(busy, text) {
				state.busy = busy;
				$('statusDot').classList.toggle('busy', busy);
				$('rescanBtn').disabled = busy;
				$('ruleBtn').disabled = busy || !state.pairs.length;
				if (!busy) {
					const pending = state.pairs.filter((p) => !p.existing).length;
					$('applyBtn').disabled = pending === 0;
				}
				if (text) $('statusText').textContent = text;
			}

			function setStatus(text) {
				$('statusText').textContent = text;
			}

			function confirmDialog(title, body, okText) {
				return new Promise((resolve) => {
					$('modalTitle').textContent = title;
					$('modalBody').textContent = body;
					$('modalOk').textContent = okText || '确认';
					$('modalMask').classList.add('show');
					const cleanup = (value) => {
						$('modalMask').classList.remove('show');
						$('modalOk').onclick = null;
						$('modalCancel').onclick = null;
						resolve(value);
					};
					$('modalOk').onclick = () => cleanup(true);
					$('modalCancel').onclick = () => cleanup(false);
				});
			}

			/* ---------- 数据读取 ---------- */

			async function loadFromEda() {
				if (!window.eda) throw new Error('未检测到 EDA 环境，请从嘉立创EDA专业版菜单打开');
				const viaTask = eda.pcb_PrimitiveVia && eda.pcb_PrimitiveVia.getAll ? eda.pcb_PrimitiveVia.getAll() : Promise.resolve([]);
				const tasks = [eda.pcb_Net.getAllNetsName(), eda.pcb_PrimitiveLine.getAll(), eda.pcb_Drc.getAllDifferentialPairs(), viaTask];
				const [nets, lines, rawPairs, vias] = await Promise.all(tasks);
				let config = null;
				if (eda.pcb_Drc.getCurrentRuleConfiguration) {
					config = await eda.pcb_Drc.getCurrentRuleConfiguration().catch(() => null);
				}
				let stackup = null;
				if (eda.pcb_Layer && eda.pcb_Layer.getStackup) {
					stackup = await eda.pcb_Layer.getStackup().catch(() => null);
				}
				return { nets: nets || [], lines: lines || [], rawPairs: normalizePairs(rawPairs), vias: vias || [], config, stackup };
			}

			function normalizePairs(raw) {
				if (!raw) return [];
				const values = Array.isArray(raw) ? raw : typeof raw === 'object' ? Object.values(raw) : [];
				return values
					.map((item) => {
						if (!item) return null;
						if (Array.isArray(item)) {
							return { name: item[0], positiveNet: item[1], negativeNet: item[2] };
						}
						return {
							name: item.name || item.Name || item.pairName,
							positiveNet: item.positiveNet || item.positive || item.posNet,
							negativeNet: item.negativeNet || item.negative || item.negNet,
						};
					})
					.filter((p) => p && p.positiveNet && p.negativeNet);
			}

			function extractRuleDefaults(config) {
				const result = { width: 6, gap: 6, tol: 5, unit: 'mil' };
				try {
					const dp = config && config.config && config.config.Physics && config.config.Physics['Differential Pair'];
					if (!dp) return result;
					const first = dp[Object.keys(dp)[0]];
					const form = first && first.form;
					if (!form) return result;
					const unit = String(form.unit || first.unit || 'mil').toLowerCase();
					result.unit = unit;
					const toMil = (value, valueUnit) => {
						const n = Number(value);
						if (!Number.isFinite(n)) return null;
						return String(valueUnit || unit).toLowerCase() === 'mm' ? n * 39.3700787 : n;
					};
					const widthTable = form.strokeWidthTables && form.strokeWidthTables.data;
					const gapTable = form.diffPairSpacingTables && form.diffPairSpacingTables.data;
					const readTable = (table) => {
						if (!table) return null;
						const key = Object.keys(table)[0];
						const row = table[key];
						if (Array.isArray(row)) return Number(row[1]);
						if (row && typeof row === 'object') {
							const raw = row.defaultValue != null ? row.defaultValue : Array.isArray(row.value) ? row.value[1] : row.value;
							return toMil(raw, unit);
						}
						return null;
					};
					const w = readTable(widthTable);
					const g = readTable(gapTable);
					const t = toMil(form.differentailPairLenTolerMax, form.toleranceUnit || unit);
					if (Number.isFinite(w) && w > 0) result.width = Math.round(w * 100) / 100;
					if (Number.isFinite(g) && g > 0) result.gap = Math.round(g * 100) / 100;
					if (Number.isFinite(t) && t > 0) result.tol = Math.round(t * 100) / 100;
				} catch (err) {
					console.warn('read rule failed', err);
				}
				return result;
			}

			/* ---------- 识别 ---------- */

			function classifier(net) {
				let m = /^(.+D)(\+|-)$/i.exec(net);
				if (m) return { base: m[1], pol: m[2] === '+' ? 'P' : 'N', rule: 'D+/D-', display: m[1].replace(/[_\-.]$/, '') };
				m = /^(.+)(\+|-)$/.exec(net);
				if (m) return { base: m[1], pol: m[2] === '+' ? 'P' : 'N', rule: '+/-', display: m[1].replace(/[_\-.]$/, '') };
				m = /^(.+)(_P|_N)$/i.exec(net);
				if (m) {
					let rule = '_P/_N';
					if (/TX$/i.test(m[1])) rule = 'TX_P/TX_N';
					else if (/RX$/i.test(m[1])) rule = 'RX_P/RX_N';
					return { base: m[1], pol: m[2].toUpperCase() === '_P' ? 'P' : 'N', rule, display: m[1].replace(/[_\-.]$/, '') };
				}
				m = /^(.+?)([PN])$/i.exec(net);
				if (m && m[1].length >= 2 && !/D$/i.test(m[1]) && !/[_\-.]$/.test(m[1])) {
					return { base: m[1], pol: m[2].toUpperCase() === 'P' ? 'P' : 'N', rule: 'P/N', display: m[1] };
				}
				m = /^(.+?)(DP|DM)$/i.exec(net);
				if (m) return { base: m[1], pol: m[2].toUpperCase() === 'DP' ? 'P' : 'N', rule: 'DP/DM', display: m[1].replace(/[_\-.]$/, '') || net };
				return null;
			}

			function interfaceFor(name) {
				for (const item of INTERFACES) {
					if (item.re.test(name)) return item;
				}
				return { label: '通用差分', ohm: 100, group: '通用 / 未识别', standard: '未命中接口关键词，按通用 100Ω 处理' };
			}

			function median(values) {
				if (!values.length) return null;
				const arr = values.slice().sort((a, b) => a - b);
				const mid = Math.floor(arr.length / 2);
				return arr.length % 2 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
			}

			function segLength(seg) {
				return Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
			}

			function buildSegments(lines) {
				const map = new Map();
				for (const line of lines) {
					try {
						const net = line.getState_Net();
						if (!net) continue;
						const seg = {
							net,
							layer: line.getState_Layer(),
							x1: Number(line.getState_StartX()),
							y1: Number(line.getState_StartY()),
							x2: Number(line.getState_EndX()),
							y2: Number(line.getState_EndY()),
							width: Number(line.getState_LineWidth()) || 0,
						};
						if (![seg.x1, seg.y1, seg.x2, seg.y2].every(Number.isFinite)) continue;
						if (!map.has(net)) map.set(net, []);
						map.get(net).push(seg);
					} catch (err) {
						console.warn('line read failed', err);
					}
				}
				return map;
			}

			function groupViasByNet(vias) {
				const map = new Map();
				for (const via of vias || []) {
					try {
						const net = via.getState_Net ? via.getState_Net() : via.net;
						if (!net) continue;
						if (!map.has(net)) map.set(net, []);
						map.get(net).push(via);
					} catch (err) {
						console.warn('via read failed', err);
					}
				}
				return map;
			}

			function buildLayerInfo(stackup) {
				const map = new Map();
				const layers = ((stackup && stackup.layers) || []).slice().sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
				const copper = layers.filter((l) => l.kind === 'copper');
				const diel = layers.filter((l) => l.kind === 'dielectric');
				copper.forEach((l, index) => {
					let hMil = null;
					let er = null;
					if (index === 0) {
						const below = diel.find((d) => d.zIndex > l.zIndex);
						if (below) { hMil = Number(below.thickness) || null; er = Number(below.permittivity) || null; }
					} else if (index === copper.length - 1) {
						const above = diel.filter((d) => d.zIndex < l.zIndex).pop();
						if (above) { hMil = Number(above.thickness) || null; er = Number(above.permittivity) || null; }
					} else {
						const above = diel.filter((d) => d.zIndex < l.zIndex).pop();
						const below = diel.find((d) => d.zIndex > l.zIndex);
						if (above && below) {
							const ha = Number(above.thickness) || 0;
							const hb = Number(below.thickness) || 0;
							const ea = Number(above.permittivity) || 4.2;
							const eb = Number(below.permittivity) || 4.2;
							hMil = (ha + hb) / 2;
							er = (ea * ha + eb * hb) / (ha + hb || 1);
						}
					}
					const aboveMeta = index === 0 ? null : diel.filter((d) => d.zIndex < l.zIndex).pop();
					const belowMeta = index === copper.length - 1 ? null : diel.find((d) => d.zIndex > l.zIndex);
					map.set(l.layerId, {
						inner: index > 0 && index < copper.length - 1,
						layerNo: index + 1,
						zIndex: Number(l.zIndex) || 0,
						name: l.layerName || l.layerType || 'Copper',
						hMil,
						er,
						h1Mil: aboveMeta ? (Number(aboveMeta.thickness) || null) : null,
						h2Mil: belowMeta ? (Number(belowMeta.thickness) || null) : null,
						er1: aboveMeta ? (Number(aboveMeta.permittivity) || null) : null,
						er2: belowMeta ? (Number(belowMeta.permittivity) || null) : null,
						tMil: Number(l.thickness) || null,
					});
				});
				return map;
			}

			function layerParams(layer) {
				const meta = layer != null && state.layerInfo ? state.layerInfo.get(layer) : null;
				const fallbackH = Number(state.hMil) > 0 ? Number(state.hMil) : 4.7;
				const fallbackEr = Number(state.er) > 1 ? Number(state.er) : 4.2;
				const fallbackT = Number(state.tMil) > 0 ? Number(state.tMil) : 1.4;
				if ((state.stackSrc === 'eda' || state.stackSrc === 'jlc') && meta && meta.hMil > 0 && meta.er > 1) {
					return {
						hMil: meta.hMil,
						er: meta.er,
						h1Mil: meta.h1Mil || meta.hMil,
						h2Mil: meta.h2Mil || meta.hMil,
						er1: meta.er1 || meta.er,
						er2: meta.er2 || meta.er,
						tMil: meta.tMil > 0 ? meta.tMil : state.tMil,
						source: state.stackSrc === 'jlc' ? ('JLC ' + (state.jlcName || '叠层')) : 'EDA叠层',
					};
				}
				return { hMil: fallbackH, er: fallbackEr, h1Mil: fallbackH, h2Mil: fallbackH, er1: fallbackEr, er2: fallbackEr, tMil: fallbackT, source: '手填' };
			}

			function dominantLayer(segs) {
				const weight = new Map();
				for (const seg of segs || []) {
					const len = segLength(seg);
					weight.set(seg.layer, (weight.get(seg.layer) || 0) + len);
				}
				let best = null;
				for (const [layer, len] of weight) {
					if (!best || len > best.len) best = { layer, len };
				}
				return best ? best.layer : null;
			}

			function gapBetween(a, b) {
				const la = segLength(a);
				const lb = segLength(b);
				if (la < 0.01 || lb < 0.01) return null;
				if (a.layer !== b.layer) return null;
				const ux = (a.x2 - a.x1) / la;
				const uy = (a.y2 - a.y1) / la;
				const vx = (b.x2 - b.x1) / lb;
				const vy = (b.y2 - b.y1) / lb;
				const cross = Math.abs(ux * vy - uy * vx);
				if (cross > 0.26) return null; // 夹角 > 15° 不视为并行段
				const t1 = (b.x1 - a.x1) * ux + (b.y1 - a.y1) * uy;
				const t2 = (b.x2 - a.x1) * ux + (b.y2 - a.y1) * uy;
				const lo = Math.max(0, Math.min(t1, t2));
				const hi = Math.min(la, Math.max(t1, t2));
				if (hi - lo < 1) return null;
				const mid = (lo + hi) / 2;
				const px = a.x1 + ux * mid;
				const py = a.y1 + uy * mid;
				const distance = Math.abs((px - b.x1) * -vy + (py - b.y1) * vx);
				return distance - a.width / 2 - b.width / 2;
			}

			function measureSpacing(posSegs, negSegs, ruleGap) {
				const gaps = [];
				for (const a of posSegs) {
					for (const b of negSegs) {
						const gap = gapBetween(a, b);
						if (gap != null && gap > -2) gaps.push(gap);
					}
				}
				if (!gaps.length) return { min: null, max: null, typ: null, count: 0 };
				const med = median(gaps);
				// 只看“真正靠近”的耦合段；端点发散/绕线会把 max 拉爆，不能据此判定整对线。
				const cap = Math.max(Number(ruleGap || 0) * 4, 20);
				const near = gaps.filter((g) => g <= cap);
				const use = near.length ? near : gaps.filter((g) => g <= med * 2 + 2);
				if (!use.length) return { min: null, max: null, typ: null, count: 0 };
				return {
					min: Math.min(...use),
					max: Math.max(...use),
					typ: median(use),
					count: use.length,
				};
			}

			function zSingle(h, w, t, er) {
				const denom = 0.8 * w + t;
				if (!(h > 0 && w > 0 && er > 1 && denom > 0)) return null;
				const z = (87 / Math.sqrt(er + 1.41)) * Math.log((5.98 * h) / denom);
				return Number.isFinite(z) ? z : null;
			}

			function striplineZ0(h, w, t, er) {
				const b = 2 * h + t;
				const denom = 0.67 * Math.PI * w * (0.8 + t / w);
				if (!(b > 0 && w > 0 && er > 1 && denom > 0)) return null;
				const z = (60 / Math.sqrt(er)) * Math.log((4 * b) / denom);
				return Number.isFinite(z) ? z : null;
			}

			function striplineZ0Asym(h1, h2, w, t, er1, er2) {
				const z1 = striplineZ0(h1, w, t, er1);
				const z2 = striplineZ0(h2, w, t, er2);
				if (z1 == null || z2 == null) return null;
				return (2 * z1 * z2) / (z1 + z2);
			}

			function zDiff(h, w, s, t, er, model, h2, er2) {
				let z0;
				let hCoupling = h;
				if (model === 'stripline') {
					const hb = h2 > 0 ? h2 : h;
					const erb = er2 > 1 ? er2 : er;
					z0 = striplineZ0Asym(h, hb, w, t, er, erb);
					hCoupling = (h + hb) / 2;
				} else {
					z0 = zSingle(h, w, t, er);
				}
				if (z0 == null || !(s > 0) || !(hCoupling > 0)) return null;
				return 2 * z0 * (1 - 0.55 * Math.exp((-0.96 * s) / hCoupling));
			}

			function solveGap(target, w, h, er, t, model, h2, er2) {
				let z0;
				let hCoupling = h;
				if (model === 'stripline') {
					const hb = h2 > 0 ? h2 : h;
					const erb = er2 > 1 ? er2 : er;
					z0 = striplineZ0Asym(h, hb, w, t, er, erb);
					hCoupling = (h + hb) / 2;
				} else {
					z0 = zSingle(h, w, t, er);
				}
				if (z0 == null || !(target > 0) || target >= 2 * z0) return null;
				const q = 1 - target / (2 * z0);
				if (!(q > 0) || q >= 0.55) return null;
				const s = -(hCoupling / 0.96) * Math.log(q / 0.55);
				if (!(s > 0) || !Number.isFinite(s)) return null;
				return { s, z: zDiff(h, w, s, t, er, model, h2, er2) };
			}

			function sensitivity(p) {
				if (p.z == null) return null;
				const base = p.z;
				const zAt = (w, h, er, t) => zDiff(h, w, p.solveGap, t, er, p.model, p.h2Mil, p.er2);
				const items = [
					{ label: '线宽 w', pct: Math.abs(zAt(p.width * 1.1, p.h1Mil || p.hMil, p.er1 || p.er, p.tMil) - base) / base * 100 },
					{ label: '介质 h', pct: Math.abs(zAt(p.width, (p.h1Mil || p.hMil) * 1.1, p.er1 || p.er, p.tMil) - base) / base * 100 },
					{ label: 'εr', pct: Math.abs(zAt(p.width, p.h1Mil || p.hMil, (p.er1 || p.er) * 1.1, p.tMil) - base) / base * 100 },
					{ label: '铜厚 t', pct: Math.abs(zAt(p.width, p.h1Mil || p.hMil, p.er1 || p.er, p.tMil * 1.1) - base) / base * 100 },
				].filter((x) => Number.isFinite(x.pct));
				items.sort((a, b) => b.pct - a.pct);
				return items;
			}

			function recommend(target, h, er, t, model, h2, er2) {
				let best = null;
				for (let w = 4; w <= 20; w += 0.5) {
					for (let s = 4; s <= 20; s += 0.5) {
						const z = zDiff(h, w, s, t, er, model, h2, er2);
						if (z == null) continue;
						const err = Math.abs(z - target);
						const score = err + (w < 5 ? 0.4 : 0) + (s < 5 ? 0.4 : 0);
						if (!best || score < best.score) best = { w, s, z, err, score };
					}
				}
				if (!best) return null;
				if (best.err > target * 0.04) return null;
				return { w: best.w, s: best.s, z: best.z };
			}

			function solveWidth(target, gap, h, er, t, model, h2, er2) {
				const calc = (w) => zDiff(h, w, gap, t, er, model, h2, er2);
				const zMinW = calc(1);
				const zMaxW = calc(80);
				if (zMinW == null || zMaxW == null) return null;
				// 线宽越大，差分阻抗越低；目标超出 1–80mil 可达范围时给出限幅结果。
				if (target >= zMinW) return { w: 1, z: zMinW, gap, clamped: true };
				if (target <= zMaxW) return { w: 80, z: zMaxW, gap, clamped: true };
				let lo = 1;
				let hi = 80;
				for (let i = 0; i < 60; i++) {
					const mid = (lo + hi) / 2;
					const z = calc(mid);
					if (z == null) return null;
					if (z > target) lo = mid;
					else hi = mid;
				}
				const w = (lo + hi) / 2;
				return { w: Number(w.toFixed(2)), z: calc(w), gap, clamped: false };
			}

			function issuesFor(pair) {
				const issues = [];
				if (!pair.posSegs.length || !pair.negSegs.length) {
					issues.push({ level: 'error', text: '未布线：先布通 P/N。' });
				} else {
					if (pair.delta > pair.tol * 2) {
						issues.push({ level: 'error', text: `长度差 ${fmt(pair.delta)}mil > 2×阈值 ${fmt(pair.tol)}mil：先做等长。` });
					} else if (pair.delta > pair.tol + 0.5) {
						issues.push({ level: 'warning', text: `长度差 ${fmt(pair.delta)}mil > ${fmt(pair.tol)}mil：复核速率/接收容限。` });
					}
					if (pair.spacing.typ != null) {
						const swing = pair.spacing.max - pair.spacing.min;
						if (swing > pair.swingTol + 0.5) {
							issues.push({
								level: 'warning',
								text: `间距 ${fmt(pair.spacing.min)}–${fmt(pair.spacing.max)}mil 波动 > ${fmt(pair.swingTol)}mil：拉回规则值。`,
							});
						}
						if (pair.spacing.min < pair.ruleGap * 0.35) {
							issues.push({ level: 'error', text: `最小间距 ${fmt(pair.spacing.min)}mil < 规则 35%：耦合过强。` });
						} else if (pair.spacing.min < pair.ruleGap * 0.85) {
							issues.push({ level: 'warning', text: `最小间距 ${fmt(pair.spacing.min)}mil < 规则 ${fmt(pair.ruleGap)}mil：查颈缩。` });
						}
					} else {
						issues.push({ level: 'warning', text: '未找到并行耦合段：确认是否布通。' });
					}
				}
				if (pair.z == null) {
					issues.push({ level: 'warning', text: '叠层参数不足，无法估算阻抗。' });
				} else {
					const errPct = ((pair.z - pair.target) / pair.target) * 100;
					if (Math.abs(errPct) > 25) {
						issues.push({ level: 'error', text: `阻抗 ${pair.z.toFixed(1)}Ω 偏离 ${fmt(errPct)}% >25%：先调线宽/间距/叠层。` });
					} else if (Math.abs(errPct) > 10) {
						issues.push({ level: 'warning', text: `阻抗 ${pair.z.toFixed(1)}Ω 偏离 ${fmt(errPct)}%：建议复核。` });
					}
				}
				return issues;
			}

			function statusFor(issues) {
				if (issues.some((i) => i.level === 'error')) return 'fail';
				if (issues.some((i) => i.level === 'warning')) return 'warn';
				return 'pass';
			}

			function makePair(name, pos, neg, rule, source, existing) {
				const posSegs = state.segments.get(pos) || [];
				const negSegs = state.segments.get(neg) || [];
				const copperLenPos = posSegs.reduce((sum, s) => sum + segLength(s), 0);
				const copperLenNeg = negSegs.reduce((sum, s) => sum + segLength(s), 0);
				const viaPos = state.viaByNet.get(pos) || [];
				const viaNeg = state.viaByNet.get(neg) || [];
				const viaLenPos = viaPos.length * state.boardThicknessMil;
				const viaLenNeg = viaNeg.length * state.boardThicknessMil;
				const lenPos = copperLenPos + viaLenPos;
				const lenNeg = copperLenNeg + viaLenNeg;
				const delta = posSegs.length && negSegs.length ? Math.abs(lenPos - lenNeg) : null;
				const spacing = measureSpacing(posSegs, negSegs, rule.gap);
				const widths = posSegs.concat(negSegs).map((s) => s.width).filter((w) => w > 0);
				const width = median(widths) || state.ruleWidth;
				const iface = interfaceFor(pos + ' ' + neg + ' ' + name);
				const sForZ = spacing.typ != null && spacing.typ > 0 ? spacing.typ : state.ruleGap;
				const layer = dominantLayer(posSegs.concat(negSegs));
				const layerMeta = layer != null && state.layerInfo ? state.layerInfo.get(layer) : null;
				const model = layerMeta ? (layerMeta.inner ? 'stripline' : 'microstrip') : (layer === 1 || layer === 2 ? 'microstrip' : 'stripline');
				const modelLabel = model === 'stripline' ? '内层带状线' : '表层微带';
				const lp = layerParams(layer);
				const asym = model === 'stripline' && (Math.abs(lp.h1Mil - lp.h2Mil) > 0.01 || Math.abs(lp.er1 - lp.er2) > 0.01);
				const zH = model === 'stripline' ? lp.h1Mil : lp.hMil;
				const zEr = model === 'stripline' ? lp.er1 : lp.er;
				const z = zDiff(zH, width, sForZ, lp.tMil, zEr, model, lp.h2Mil, lp.er2);
				const pair = {
					name,
					pos,
					neg,
					rule,
					source,
					existing: !!existing,
					interface: iface.label,
					group: iface.group,
					layer,
					layerName: layerMeta ? layerMeta.name : (layer === 1 || layer === 2 ? '表层' : '内层'),
					model,
					modelLabel: model === 'stripline' && asym ? '内层偏置带状线' : modelLabel,
					standard: iface.standard,
					target: iface.ohm,
					width,
					ruleGap: state.ruleGap,
					ruleWidth: state.ruleWidth,
					tol: state.tol,
					swingTol: state.swingTol,
					copperLenPos,
					copperLenNeg,
					viaCountPos: viaPos.length,
					viaCountNeg: viaNeg.length,
					viaLenPos,
					viaLenNeg,
					lenPos,
					lenNeg,
					delta,
					spacing,
					z,
					hMil: lp.hMil,
					er: lp.er,
					h1Mil: lp.h1Mil,
					h2Mil: lp.h2Mil,
					er1: lp.er1,
					er2: lp.er2,
					stackAsym: asym,
					tMil: lp.tMil,
					paramsSource: lp.source,
					posSegs,
					negSegs,
				};
				pair.issues = issuesFor(pair);
				pair.status = statusFor(pair.issues);
				pair.rec = pair.z == null ? null : recommend(pair.target, pair.model === 'stripline' ? pair.h1Mil : pair.hMil, pair.model === 'stripline' ? pair.er1 : pair.er, pair.tMil, pair.model, pair.h2Mil, pair.er2);
				pair.solveGap = sForZ;
				pair.sens = sensitivity(pair);
				const opts = [];
				const zH0 = pair.model === 'stripline' ? pair.h1Mil : pair.hMil;
				const zEr0 = pair.model === 'stripline' ? pair.er1 : pair.er;
				const a = solveGap(pair.target, pair.ruleW, zH0, zEr0, pair.tMil, pair.model, pair.h2Mil, pair.er2);
				if (a) opts.push({ label: '按规则线宽', w: pair.ruleW, s: a.s, z: a.z });
				const b = solveWidth(pair.target, pair.ruleGap, zH0, zEr0, pair.tMil, pair.model, pair.h2Mil, pair.er2);
				if (b) opts.push({ label: '按规则间距', w: b.w, s: pair.ruleGap, z: b.z });
				if (pair.rec) opts.push({ label: '阻抗优先', w: pair.rec.w, s: pair.rec.s, z: pair.rec.z });
				pair.options = opts;
				pair.solve = pair.z == null ? null : solveWidth(pair.target, sForZ, zH, zEr, lp.tMil, pair.model, lp.h2Mil, lp.er2);
				const layerCount = state.layerInfo && state.layerInfo.size ? state.layerInfo.size : (state.stackLayers || 0);
				const outer = pair.model !== 'stripline';
				pair.uncertainty = pair.paramsSource.startsWith('JLC')
					? (outer && layerCount <= 4 ? 8 : 12)
					: (pair.paramsSource === 'EDA叠层' ? (outer ? 10 : 12) : 15);
				pair.layerCount = layerCount;
				return pair;
			}

			function detectPairs() {
				const buckets = new Map();
				for (const net of state.nets) {
					if (!net || POWER_GROUND.test(net)) continue;
					const c = classifier(net);
					if (!c) continue;
					const key = c.rule + '|' + c.base.toLowerCase();
					if (!buckets.has(key)) buckets.set(key, { pos: null, neg: null, rule: c.rule, display: c.display });
					const bucket = buckets.get(key);
					bucket[c.pol === 'P' ? 'pos' : 'neg'] = net;
				}
				const existingKeys = new Set();
				for (const p of state.rawPairs) {
					existingKeys.add(p.positiveNet + '\u0000' + p.negativeNet);
				}
				const covered = new Set();
				for (const p of state.rawPairs) {
					covered.add(p.positiveNet);
					covered.add(p.negativeNet);
				}
				const out = [];
				for (const p of state.rawPairs) {
					const name = p.name || p.positiveNet.replace(/(_P|\+|-)$/i, '');
					out.push(makePair(name, p.positiveNet, p.negativeNet, '已配置', 'existing', true));
				}
				const seen = new Set();
				for (const bucket of buckets.values()) {
					if (!bucket.pos || !bucket.neg || bucket.pos === bucket.neg) continue;
					const key = bucket.pos + '\u0000' + bucket.neg;
					if (seen.has(key) || covered.has(bucket.pos) || covered.has(bucket.neg)) continue;
					seen.add(key);
					const base = (bucket.display || bucket.pos).replace(/[_\-.]$/, '');
					const name = uniqueName(base, out);
					out.push(makePair(name, bucket.pos, bucket.neg, bucket.rule, 'detected', false));
				}
				out.sort((a, b) => {
					const rank = { fail: 0, warn: 1, pass: 2 };
					const ga = GROUP_ORDER.indexOf(a.group);
					const gb = GROUP_ORDER.indexOf(b.group);
					if (ga !== gb) return (ga < 0 ? 99 : ga) - (gb < 0 ? 99 : gb);
					return rank[a.status] - rank[b.status] || a.name.localeCompare(b.name, 'zh-CN');
				});
				return out;
			}

			function uniqueName(base, pairs) {
				let name = base || 'DIFF';
				let n = 2;
				const used = new Set(pairs.map((p) => p.name));
				while (used.has(name)) name = base + '_' + n++;
				return name;
			}

			/* ---------- 渲染 ---------- */

			function fmt(value) {
				if (value == null || !Number.isFinite(Number(value))) return '—';
				const n = Number(value);
				return Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1);
			}

			function fmtMm(value) {
				if (value == null || !Number.isFinite(Number(value))) return '—';
				return Number(value).toFixed(3).replace(/\.?0+$/, '');
			}

			function spacingLabel(pair) {
				const s = pair.spacing || {};
				if (s.typ == null) return '—';
				if (s.max != null && s.min != null && s.max - s.min > 0.2) {
					return `${fmt(s.min)}–${fmt(s.max)} mil`;
				}
				return `${fmt(s.typ)} mil`;
			}

			function statusBadge(status) {
				const map = { pass: ['通过', 'pass'], warn: ['建议复核', 'warn'], fail: ['高风险', 'fail'] };
				const item = map[status] || ['—', 'neutral'];
				return `<span class="badge ${item[1]}">${item[0]}</span>`;
			}

			function visiblePairs() {
				return state.pairs.filter((p) => {
					if (!$('showConfigured').checked && p.existing) return false;
					if ($('onlyBad').checked && p.status === 'pass') return false;
					return true;
				});
			}


			const JLC_NOTES = {
				'JLC04161H-7628': { title: '7628 · 通用 4 层', desc: '成本低、交期快，普通数字/电源/一般高速首选。' },
				'JLC04161H-3313': { title: '3313 · 薄介质 4 层', desc: 'L1-L2 更近，适合 USB 90Ω、常规差分。' },
				'JLC04161H-3313A': { title: '3313A · 4 层', desc: '官方常见“方案一”，介质略厚，通用高速。' },
				'JLC06161H-3313': { title: '3313 · 常用 6 层', desc: '3313+2116 混压，适合多层参考/更多布线。' },
			};

			function setStackNote(title, desc) {
				const el = $('stackNote');
				if (!el) return;
				el.innerHTML = `<b>${escapeHtml(title)}</b><span>${escapeHtml(desc)}</span>`;
				el.style.display = '';
			}

			function updateStackNote() {
				const src = $('stackSrc').value;
				if (src === 'manual') {
					setStackNote('手填参数', '按板厂实际叠层填 h/εr/t；不确定时优先选 JLC 常用叠层。');
					return;
				}
				if (src === 'eda') {
					setStackNote('EDA 自动叠层', '按当前 PCB 的物理叠层逐层读取；读不到时回退主走线层估算。');
					return;
				}
				const stack = selectedJlcStack();
				const info = stack ? JLC_NOTES[stack.name] : null;
				if (info) setStackNote(info.title, info.desc);
				else setStackNote('非主推叠层', '按同一公式估算；建议用嘉立创阻抗神器复核，或切手填按实测叠层调整。');
			}

			function updateStackDetail() {
				const el = $('stackDetail');
				if (!el) return;
				if (state.stackSrc === 'manual') {
					el.style.display = 'none';
					return;
				}
				const chip = (label, h, er, extra) => {
					const erVal = Number(er);
					const erText = erVal > 1 ? erVal.toFixed(2) : '4.20*';
					return `<span class="layer-chip"><b>${escapeHtml(label)}</b>${Number(h).toFixed(1)}mil · εr ${erText}${extra ? ' · ' + escapeHtml(extra) : ''}</span>`;
				};
				if (!state.layerInfo || !state.layerInfo.size) {
					el.innerHTML = `<b>自动叠层</b><div class="layer-chips">${chip('主走线层', state.hMil || 0, state.er || 0, `t=${Number(state.tMil || 0).toFixed(1)}mil`)}</div>`;
					el.style.display = '';
					return;
				}
				const layers = [...state.layerInfo.values()].sort((a, b) => a.zIndex - b.zIndex);
				const chips = layers.map((lp) => chip(`L${lp.layerNo}${lp.inner ? '内' : '外'}`, lp.hMil || 0, lp.er || 0)).join('');
				el.innerHTML = `<b>自动叠层 · 逐层参数</b><div class="layer-chips">${chips}</div>`;
				el.style.display = '';
			}

			function setStackInputsLocked(locked) {
				['h', 'er', 't'].forEach((id) => {
					const el = $(id);
					if (!el) return;
					el.disabled = !!locked;
					el.title = locked ? '由叠层自动带入，不能手改；切到“手填参数”后可修改' : '';
				});
			}

			function selectedJlcStack() {
				const name = $('jlcStack') ? $('jlcStack').value : '';
				return JLC_STACKUPS.find((s) => s.name === name) || null;
			}

			function populateJlcStacks() {
				const sel = $('jlcStack');
				if (!sel) return;
				const common = ['JLC04161H-7628', 'JLC04161H-3313', 'JLC04161H-3313A', 'JLC06161H-3313'];
				const opt = (s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)} · ${s.layerCount} 层 · ${s.thicknessMm}mm</option>`;
				const main = JLC_STACKUPS.filter((s) => common.includes(s.name));
				const rest = JLC_STACKUPS.filter((s) => !common.includes(s.name));
				sel.innerHTML = `<optgroup label="常用推荐（优先适配）">${main.map(opt).join('')}</optgroup><optgroup label="其他叠层（按同一模型估算）">${rest.map(opt).join('')}</optgroup>`;
			}

			function buildJlcLayerInfo(stack) {
				const map = new Map();
				if (!stack) return map;
				const MIL = 39.3700787;
				const hs = [stack.h1Mm, stack.h2Mm, stack.h3Mm, stack.h4Mm, stack.h5Mm].filter((v) => v > 0);
				const ers = [stack.er1, stack.er2, stack.er3, stack.er4, stack.er5].filter((v) => v > 1);
				const total = Math.min(stack.layerCount || hs.length + 1, hs.length + 1);
				for (let layer = 1; layer <= total; layer++) {
					const inner = layer > 1 && layer < total;
					const tMil = inner ? stack.copperInnerMm * MIL : stack.copperOuterMm * MIL;
					if (!inner) {
						const idx = layer === 1 ? 0 : hs.length - 1;
						map.set(layer, { layerNo: layer, zIndex: layer, inner: false, hMil: hs[idx] * MIL, er: ers[idx], h1Mil: hs[idx] * MIL, h2Mil: hs[idx] * MIL, er1: ers[idx], er2: ers[idx], tMil });
					} else {
						const above = hs[layer - 2], below = hs[layer - 1];
						map.set(layer, { layerNo: layer, zIndex: layer, inner: true, hMil: (above + below) / 2 * MIL, er: (ers[layer - 2] + ers[layer - 1]) / 2, h1Mil: above * MIL, h2Mil: below * MIL, er1: ers[layer - 2], er2: ers[layer - 1], tMil });
					}
				}
				return map;
			}

			function applyJlcStack(resetFields = true) {
				const stack = selectedJlcStack();
				if (!stack) return;
				state.jlcName = stack.name;
				state.layerInfo = buildJlcLayerInfo(stack);
				state.hMm = stack.h1Mm;
				state.er = stack.er1;
				state.tMm = stack.copperOuterMm;
				state.stackSrc = 'jlc';
				updateStackNote();
				updateStackDetail();
				setStackInputsLocked(true);
				if (resetFields) {
					$('h').value = stack.h1Mm.toFixed(4);
					$('er').value = stack.er1.toFixed(3);
					$('t').value = stack.copperOuterMm.toFixed(4);
				}
			}

			function refreshStackSummary() {
				const el = $('stackSummary');
				if (!el) return;
				let label = '';
				let detail = '';
				if (state.stackSrc === 'jlc') {
					const stack = selectedJlcStack();
					label = `JLC · ${stack ? stack.layerCount : 4}层`;
					detail = stack ? `JLC 官方叠层 ${stack.name} · ${stack.layerCount} 层 · L1 h=${(stack.h1Mm*39.3701).toFixed(1)}mil εr=${stack.er1}` : 'JLC 官方叠层';
				} else if (state.stackSrc === 'eda' && state.layerInfo && state.layerInfo.size) {
					const layers = [...state.layerInfo.values()].sort((a, b) => a.zIndex - b.zIndex);
					const total = layers.length;
					const parts = layers.map((lp) => `L${lp.layerNo} ${lp.inner ? '带状线' : '微带'}`);
					label = `${total}层 · 逐层`;
					detail = `${total} 层板 · ${parts.join(' / ')}`;
				} else {
					const total = Number($('preset').value) || 2;
					if (total === 4) {
						label = '4层 · 外微带/内带状';
						detail = '4 层板 · L1/L4 微带、L2/L3 带状线（手填参数）';
					} else {
						label = `${total}层 · 外层微带`;
						detail = `${total} 层板 · L1/L2 微带（手填参数）`;
					}
				}
				el.textContent = label;
				el.title = detail;
			}

			function renderAll() {
				const pairs = visiblePairs();
				const counts = { total: state.pairs.length, pass: 0, warn: 0, fail: 0 };
				for (const p of state.pairs) counts[p.status] += 1;
				$('kTotal').textContent = counts.total;
				$('kPass').textContent = counts.pass;
				$('kWarn').textContent = counts.warn;
				$('kFail').textContent = counts.fail;
				refreshStackSummary();
				$('tableMeta').textContent = state.scannedAt
					? `${state.nets.length} 个网络 · ${state.pairs.length} 对 · 阻抗基于 h=${fmt(state.hMil)}mil εr=${state.er}`
					: '尚未扫描';
				renderTable(pairs);
				const pending = state.pairs.filter((p) => !p.existing).length;
				$('applyBtn').disabled = pending === 0 || state.busy;
				$('applyBtn').textContent = pending ? `写入缺失差分对 (${pending})` : '差分对已齐全';
				$('ruleBtn').disabled = state.busy || !state.pairs.length;
				$('applyNote').textContent = pending ? '识别结果不会自动写入，确认后再执行' : '所有识别结果均已存在于工程中';
				$('csvBtn').disabled = !state.pairs.length;
				$('copyBtn').disabled = !state.pairs.length;
				renderDetail();
			}

			function renderTable(pairs) {
				if (!pairs.length) {
					$('tableWrap').innerHTML = `<div class="empty"><div><b>没有可显示的差分对</b>${
						state.pairs.length ? '当前筛选条件下没有结果，试试取消“只看异常项”' : '请确认当前 PCB 已布线，或网络命名符合 _P/_N、P/N、+/-、DP/DM 等规则'
					}</div></div>`;
					return;
				}
				let lastGroup = null;
				const rows = pairs
					.map((p, index) => {
						const selected = state.selected && state.selected.name === p.name && state.selected.pos === p.pos;
						const deltaClass = p.delta == null ? '' : p.delta > p.tol ? 'bad' : p.delta > p.tol * 0.8 ? 'warnc' : 'good';
						const impErr = p.z == null ? null : ((p.z - p.target) / p.target) * 100;
						const impClass = impErr == null ? '' : Math.abs(impErr) > 20 ? 'bad' : Math.abs(impErr) > 10 ? 'warnc' : 'good';
						const groupRow = p.group !== lastGroup
							? `<tr class="group-row"><td colspan="8">${escapeHtml(p.group || '通用 / 未识别')}</td></tr>`
							: '';
						lastGroup = p.group;
						return groupRow + `<tr data-index="${index}" class="${selected ? 'selected' : ''}">
							<td><span class="pair-name">${escapeHtml(p.name)}</span><span class="sub">${escapeHtml(p.rule)}${p.existing ? ' · 已写入' : ' · 待写入'}</span></td>
							<td>${escapeHtml(p.interface)}</td>
							<td class="mono">${p.target} Ω</td>
							<td class="mono ${impClass}">${p.z == null ? '—' : p.z.toFixed(1)} Ω</td>
							<td class="mono ${impClass}">${impErr == null ? '—' : (impErr > 0 ? '+' : '') + impErr.toFixed(1) + '%'}</td>
							<td class="mono ${deltaClass}" title="铜线 P ${fmt(p.copperLenPos)} + 过孔 ${p.viaCountPos}×63 mil；N ${fmt(p.copperLenNeg)} + ${p.viaCountNeg}×63 mil">${p.delta == null ? '—' : fmt(p.delta) + ' mil'}${(p.viaCountPos || 0) + (p.viaCountNeg || 0) ? '<span class="len-badge">含过孔</span>' : ''}</td>
							<td class="mono">${spacingLabel(p)}</td>
							<td>${statusBadge(p.status)}</td>
						</tr>`;
					})
					.join('');
				$('tableWrap').innerHTML = `<table><thead><tr><th>差分对 / 匹配</th><th>接口</th><th>目标</th><th>估算</th><th>偏差</th><th>长度差</th><th>间距</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table>`;
				$('tableWrap')
					.querySelectorAll('tbody tr[data-index]')
					.forEach((tr) =>
						tr.addEventListener('click', () => {
							const pair = pairs[Number(tr.dataset.index)];
							state.selected = pair;
							renderAll();
						}),
					);
			}

			function gaugeSvg(pair) {
				const max = Math.max(pair.target * 1.6, 160);
				const pct = Math.max(0, Math.min(1, (pair.z || 0) / max));
				const color = pair.status === 'fail' ? '#b42318' : pair.status === 'warn' ? '#b45309' : '#0f766e';
				const arc = Math.PI * 50;
				return `<svg viewBox="0 0 120 66" aria-hidden="true">
					<path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#e8edf1" stroke-width="9" stroke-linecap="round"/>
					<path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"
						stroke-dasharray="${(pct * arc).toFixed(1)} 999"/>
					<line x1="60" y1="60" x2="60" y2="18" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="2 3" transform="rotate(${(pct * 180 - 90).toFixed(1)} 60 60)"/>
				</svg>`;
			}

			function whyFor(p, impErr) {
				const parts = [
					'判定尺度：高风险＝有硬伤或严重偏离，建议改后再投；建议复核＝超出建议值，但不是不合格，可结合接口、板厂工艺和实测复核后接受；通过＝当前参数未触发硬伤，不代表绝对安全。',
				];
				const layerText = p.model === 'stripline'
					? `这条线在 ${p.layerName}（内层），按带状线公式；2 层板没有内层，只有外层微带。`
					: `这条线在 ${p.layerName}（外层），按微带线公式；4 层板的 L2/L3 才用带状线。`;
				parts.push(layerText);
				if (impErr != null) {
					const modelText = p.model === 'stripline'
						? (p.stackAsym ? '上下介质分别算对称带状线，再按偏置/谐波组合' : '对称带状线（b=2h+t）')
						: 'IPC-2141 微带线';
					parts.push(`阻抗用${modelText} + 边耦合修正估算，模型本身约有 ±10–15% 不确定度；偏置叠层、阻焊和频率更高时误差会更大。因此 10% 内不报警，10%–25% 只提示复核，超过 25% 才判高风险；投产前请用板厂叠层或场求解器确认。`);
				}
				if (p.delta != null) {
					parts.push(`长度差 = 铜线逐段 + 过孔×板厚(按 1.6mm 通孔估算)：P 铜线 ${fmt(p.copperLenPos)} + ${p.viaCountPos}×63 mil，N 铜线 ${fmt(p.copperLenNeg)} + ${p.viaCountNeg}×63 mil；阈值是建议值，速率越高越应收紧。`);
				}
				if (p.spacing.min != null) {
					parts.push('间距变小时，两根线的边耦合增强，差分阻抗会下降；间距突变会让局部阻抗不连续，产生反射和共模分量。所以这里看 min–max 波动，而不只看平均值。');
				}
				return parts.join(' ');
			}

			function renderDetail() {
				const p = state.selected;
				if (!p) {
					$('detail').innerHTML = `<div class="detail-empty">选择左侧任意差分对<br />查看阻抗、长度差与间距详情</div>`;
					return;
				}
				const impErr = p.z == null ? null : ((p.z - p.target) / p.target) * 100;
				const why = whyFor(p, impErr);
				const issues = p.issues.length
					? p.issues.map((i) => `<div class="issue ${i.level}">${i.level === 'error' ? '✕' : i.level === 'warning' ? '!' : '✓'} ${escapeHtml(i.text)}</div>`).join('')
					: `<div class="issue pass">✓ 长度差、阻抗与间距均在阈值内。</div>`;
				let rec;
				if (p.rec && (p.status !== 'pass' || Math.abs(p.rec.w - p.width) > 0.4)) {
					rec = `<div class="rec">建议组合（同时调宽/距）<b>${p.rec.w.toFixed(1)} / ${p.rec.s.toFixed(1)} mil</b><br/>预估 ${p.rec.z.toFixed(1)} Ω · 更接近 ${p.target} Ω 目标</div>`;
				} else if (p.z != null && Math.abs(impErr) > 10) {
					rec = `<div class="rec">在 4–12 mil 工艺窗口内难以达到 <b>${p.target} Ω</b>。<br/>建议调整介质厚度 h、叠层，或与板厂确认阻抗目标。</div>`;
				} else {
					rec = `<div class="rec">当前线宽 <b>${fmt(p.width)} mil</b>、间距 <b>${fmt(p.ruleGap)} mil</b> 已接近目标，保持即可。</div>`;
				}
				const solveLine = p.solve
					? `<div class="rec">反推线宽（只调宽，固定 s=<b>${fmt(p.solveGap)} mil</b>） → <b>${p.solve.w.toFixed(2)} mil</b><br/>估算 ${p.solve.z.toFixed(1)} Ω${p.solve.clamped ? '（受 1–80 mil 限幅，需改叠层/间距）' : ''}</div>`
					: '';
				rec += solveLine;
				if (p.options && p.options.length) {
					rec += `<div class="rec"><b>可选方案（点击“阻抗建议”可查看）</b><br/>${p.options.map((o) => `${o.label}：W <b>${o.w.toFixed(2)}</b> / S <b>${o.s.toFixed(2)}</b> mil → ${o.z.toFixed(1)} Ω`).join('<br/>')}</div>`;
				}
				if (p.sens && p.sens.length) {
					rec += `<div class="rec"><b>±10% 参数敏感度</b>：${p.sens.map((x) => `${x.label} ${x.pct.toFixed(1)}%`).join(' · ')}<br/>最敏感：<b>${p.sens[0].label}</b>，优先管控它。</div>`;
				}
				$('detail').innerHTML = `
					<div class="detail-top">
						<div><h2>${escapeHtml(p.name)}</h2><div class="nets">+ ${escapeHtml(p.pos)}<br/>− ${escapeHtml(p.neg)}</div></div>
						${statusBadge(p.status)}
					</div>
					<div class="gauge-wrap">
						<div class="gauge">
							${gaugeSvg(p)}
							<div class="value"><b>${p.z == null ? '—' : Math.round(p.z)}</b><span>估算差分阻抗 Ω</span></div>
						</div>
					</div>
					<div class="target-row"><span>目标 <b>${p.target} Ω</b></span><span>偏差 <b class="${impErr == null ? '' : Math.abs(impErr) > 10 ? 'warnc' : 'good'}">${impErr == null ? '—' : (impErr > 0 ? '+' : '') + impErr.toFixed(1) + '%'}</b></span></div>
					<div class="metrics">
						<div class="metric"><span>长度差 / 阈值</span><b>${p.delta == null ? '—' : fmt(p.delta)} / ${fmt(p.tol)} mil</b><small class="metric-note">P/N 过孔 ${p.viaCountPos}/${p.viaCountNeg} 个 · 按 1.6mm 通孔估算</small></div>
						<div class="metric"><span>线宽（实测中位）</span><b>${fmt(p.width)} mil</b></div>
						<div class="metric"><span>间距 min–max</span><b>${p.spacing.min == null ? '—' : fmt(p.spacing.min) + '–' + fmt(p.spacing.max)}</b></div>
						<div class="metric"><span>接口 / 匹配规则</span><b style="font-size:11.5px">${escapeHtml(p.interface)} · ${escapeHtml(p.rule)}</b></div>
					</div>
					<div class="std-note">标准依据：${escapeHtml(p.standard || '按通用差分规则')}<br/>模型：${escapeHtml(p.modelLabel)} · ${escapeHtml(p.layerName)} · ${p.stackAsym ? `h上=${fmt(p.h1Mil)} / h下=${fmt(p.h2Mil)} mil · εr上=${fmt(p.er1)} / εr下=${fmt(p.er2)}` : `h=${fmt(p.hMil)} mil · εr=${fmt(p.er)}`} · ${p.paramsSource === 'EDA叠层' ? (p.stackAsym ? 'EDA叠层（偏置）' : 'EDA叠层（单层近似）') : '手填叠层约 ±10–15%'}</div>
					<div class="accuracy-note">±${p.uncertainty}% · 未含阻焊/过孔 · 仅筛查</div>
					<div class="issues">${issues}</div>
					${rec}
					<div class="detail-actions">
						<button class="btn small" data-highlight="pos">定位正网络</button>
						<button class="btn small" data-highlight="neg">定位负网络</button>
					</div>`;
				$('detail')
					.querySelectorAll('[data-highlight]')
					.forEach((btn) =>
						btn.addEventListener('click', async () => {
							const net = btn.dataset.highlight === 'pos' ? p.pos : p.neg;
							try {
								if (eda.pcb_Net.unhighlightNet) {
									for (const old of state.highlighted) await eda.pcb_Net.unhighlightNet(old).catch(() => {});
								}
								await eda.pcb_Net.highlightNet(net);
								state.highlighted = [net];
								toast('已在画布中高亮 ' + net);
							} catch (err) {
								toast('高亮失败：' + err.message);
							}
						}),
					);
			}

			/* ---------- 动作 ---------- */

			async function scan() {
				if (state.busy) return;
				setBusy(true, '正在读取当前 PCB…');
				try {
					const data = await loadFromEda();
					state.nets = data.nets;
					state.lines = data.lines;
					state.rawPairs = data.rawPairs;
					const rule = extractRuleDefaults(data.config);
					if (!state.ruleLoaded) {
						$('ruleWidth').value = String(Math.round(rule.width * 100) / 100);
						$('ruleGap').value = String(Math.round(rule.gap * 100) / 100);
						state.ruleLoaded = true;
					}
					state.stackup = data.stackup;
					state.boardThicknessMil = Number(data.stackup && data.stackup.totalThickness) || 63;
					state.layerInfo = buildLayerInfo(data.stackup);
					const firstLayer = [...state.layerInfo.values()].sort((a, b) => a.zIndex - b.zIndex)[0];
					if (firstLayer) {
						const hMil = Number(firstLayer.hMil || 0);
						const erVal = Number(firstLayer.er || 0);
						const tMil = Number(firstLayer.tMil || state.tMil || 0);
						$('h').value = hMil > 0 ? (hMil * 0.0254).toFixed(4) : '0.1200';
						$('er').value = erVal > 1 ? erVal.toFixed(3) : '4.200';
						$('t').value = tMil > 0 ? (tMil * 0.0254).toFixed(4) : '0.0350';
					}
					readParams();
					refreshStackSummary();
					state.segments = buildSegments(state.lines);
					state.viaByNet = groupViasByNet(data.vias);
					state.pairs = detectPairs();
					state.selected = state.pairs.find((p) => p.status !== 'pass') || state.pairs[0] || null;
					state.scannedAt = new Date();
					renderAll();
					setStatus(`已扫描 ${state.nets.length} 个网络 · ${state.pairs.length} 对`);
					if (!state.pairs.length) toast('未发现差分对：请检查网络命名或先布线');
				} catch (err) {
					console.error(err);
					setStatus('扫描失败');
					$('tableWrap').innerHTML = `<div class="empty"><div><b>读取 PCB 失败</b>${escapeHtml(err.message || err)}</div></div>`;
					toast('扫描失败：' + (err.message || err));
				} finally {
					setBusy(false);
				}
			}

			function recompute() {
				if (!state.segments || !state.pairs.length) return;
				const selectedKey = state.selected ? state.selected.pos + '\u0000' + state.selected.neg : null;
				state.pairs = detectPairs();
				state.selected = state.pairs.find((p) => p.pos + '\u0000' + p.neg === selectedKey) || state.pairs[0] || null;
				renderAll();
				setStatus(`参数已更新 · ${state.pairs.length} 对`);
			}

			function readParams() {
				const h = Number($('h').value);
				const er = Number($('er').value);
				const t = Number($('t').value);
				const tol = Number($('tol').value);
				const swing = Number($('swing').value);
				const width = Number($('ruleWidth').value);
				const gap = Number($('ruleGap').value);
				const src = $('stackSrc').value;
				if (state.stackSrc === 'manual') state.manual = { h: $('h').value, er: $('er').value, t: $('t').value };
				state.stackSrc = (src === 'eda' || src === 'jlc') ? src : 'manual';
				if (state.stackSrc === 'jlc') applyJlcStack(false);
				if (state.stackSrc !== 'manual') {
					if (!(Number($('h').value) > 0)) $('h').value = '0.1200';
					if (!(Number($('er').value) > 1)) $('er').value = '4.200';
					if (!(Number($('t').value) > 0)) $('t').value = '0.0350';
				}
				const autoStack = state.stackSrc !== 'manual';
				setStackInputsLocked(autoStack);
				updateStackDetail();
				const h2 = Number($('h').value);
				const er2 = Number($('er').value);
				const t2 = Number($('t').value);
				if (!autoStack && !(h > 0 && er > 1 && t > 0 && tol > 0 && swing > 0)) {
					throw new Error('参数必须为正数：h、εr、铜厚、等长阈值、突变阈值');
				}
				if (!(width >= 2 && width <= 30 && gap >= 2 && gap <= 30)) {
					throw new Error('规则线宽/间距需在 2–30 mil 之间');
				}
				state.hMil = ((autoStack ? h2 : h) / 0.0254);
				state.tMil = ((autoStack ? t2 : t) / 0.0254);
				state.hMm = autoStack ? h2 : h;
				state.er = autoStack ? er2 : er;
				state.tMm = autoStack ? t2 : t;
				state.tol = tol;
				state.swingTol = swing;
				state.ruleWidth = width;
				state.ruleGap = gap;
				// 2/4 层默认 1.6mm 板厚；自定义叠层暂按同一通孔长度估算。
				state.boardThicknessMil = 63;
			}

			async function applyPairs() {
				const pending = state.pairs.filter((p) => !p.existing);
				if (!pending.length) return;
				if (!eda.pcb_Drc.createDifferentialPair) {
					toast('当前版本不支持创建差分对 API');
					return;
				}
				const names = pending.slice(0, 8).map((p) => `· ${p.name}  (${p.pos} / ${p.neg})`);
				const ok = await confirmDialog(
					`写入 ${pending.length} 对差分对？`,
					`将在当前 PCB 中创建以下差分对，并保存工程：\n${names.join('\n')}${pending.length > 8 ? '\n…' : ''}\n\n不会修改线宽/间距规则。`,
					'写入并保存',
				);
				if (!ok) return;
				setBusy(true, '正在写入差分对…');
				let success = 0;
				const failed = [];
				for (const pair of pending) {
					try {
						const created = await eda.pcb_Drc.createDifferentialPair(pair.name, pair.pos, pair.neg);
						if (created === false) throw new Error('接口返回失败');
						success += 1;
					} catch (err) {
						failed.push(pair.name + ': ' + (err.message || err));
					}
				}
				if (success && eda.pcb_Document && eda.pcb_Document.save) {
					await eda.pcb_Document.save().catch((err) => failed.push('保存失败: ' + err.message));
				}
				setBusy(false, `已写入 ${success} 对`);
				toast(`写入完成：成功 ${success} 对${failed.length ? '，失败 ' + failed.length + ' 对' : ''}`);
				await scan();
			}

			function patchDiffRule(config, widthMil, gapMil, tolMil) {
				const dp = config && config.Physics && config.Physics['Differential Pair'];
				if (!dp) throw new Error('当前规则配置中没有“Differential Pair”分类');
				const key = Object.keys(dp)[0];
				const entry = dp[key];
				const form = entry && entry.form;
				if (!form) throw new Error('无法读取差分对规则表单');
				const unit = String(form.unit || entry.unit || 'mm').toLowerCase();
				const toUnit = (mil) => (unit === 'mm' ? mil * 0.0254 : mil);
				const width = toUnit(widthMil);
				const gap = toUnit(gapMil);
				const tol = toUnit(tolMil);
				const patch = (table, value) => {
					const data = table && table.data;
					if (!data) return;
					for (const row of Object.values(data)) {
						if (Array.isArray(row)) {
							row[0] = Math.min(Number(row[0]) || value, value);
							row[1] = value;
							row[2] = Math.max(Number(row[2]) || value, value);
						} else if (row && typeof row === 'object' && typeof row.defaultValue === 'number') {
							row.defaultValue = value;
							if (typeof row.minValue === 'number') row.minValue = Math.min(row.minValue, value);
							if (typeof row.maxValue === 'number') row.maxValue = Math.max(row.maxValue, value);
						}
					}
				};
				patch(form.strokeWidthTables, width);
				patch(form.diffPairSpacingTables, gap);
				form.differentailPairLenTolerMax = tol;
				form.toleranceUnit = unit;
				return { ruleName: key, unit };
			}

			async function applyRule() {
				if (state.busy) return;
				if (!eda.pcb_Drc.overwriteCurrentRuleConfiguration || !eda.pcb_Drc.getCurrentRuleConfiguration) {
					toast('当前版本不支持设计规则写入 API');
					return;
				}
				try {
					readParams();
				} catch (err) {
					toast(err.message);
					return;
				}
				const ok = await confirmDialog(
					'写入默认差分规则？',
					`将把当前 PCB 的默认差分对规则改为：\n线宽 ${fmt(state.ruleWidth)} mil / 间距 ${fmt(state.ruleGap)} mil / 等长公差 ${fmt(state.tol)} mil\n\n影响所有未单独指定规则的差分对；写回后立即保存工程。`,
					'写入规则',
				);
				if (!ok) return;
				setBusy(true, '正在写入默认差分规则…');
				try {
					const current = await eda.pcb_Drc.getCurrentRuleConfiguration();
					if (!current || !current.config) throw new Error('读取当前设计规则失败');
					const clone = JSON.parse(JSON.stringify(current.config));
					const meta = patchDiffRule(clone, state.ruleWidth, state.ruleGap, state.tol);
					const written = await eda.pcb_Drc.overwriteCurrentRuleConfiguration(clone);
					if (written === false) throw new Error('EDA 拒绝覆写当前规则配置');
					const verify = await eda.pcb_Drc.getCurrentRuleConfiguration();
					const check = extractRuleDefaults(verify || {});
					if (Math.abs(check.width - state.ruleWidth) > 0.15 || Math.abs(check.gap - state.ruleGap) > 0.15) {
						throw new Error(`规则回读不一致（宽 ${fmt(check.width)} / 距 ${fmt(check.gap)} mil）`);
					}
					if (eda.pcb_Document && eda.pcb_Document.save) {
						await eda.pcb_Document.save();
					}
					state.ruleLoaded = false;
					setBusy(false, '默认差分规则已写入');
					toast(`规则已写入并保存：${meta.ruleName} · 宽 ${fmt(state.ruleWidth)} / 距 ${fmt(state.ruleGap)} mil`);
					await scan();
				} catch (err) {
					setBusy(false, '规则写入失败');
					toast('规则写入失败：' + (err.message || err));
				}
			}

			function reportText() {
				const lines = [
					'差分对合规报告',
					'生成时间：' + new Date().toLocaleString('zh-CN'),
					`叠层：h=${fmtMm(state.hMm)}mm, εr=${state.er}, t=${fmtMm(state.tMm)}mm；等长阈值=${fmt(state.tol)}mil；间距突变阈值=${fmt(state.swingTol)}mil`,
					'判定：高风险=建议改后再投；建议复核=不是不合格，可复核后接受；通过=当前参数未触发硬伤。阈值只是筛查建议，不是接口标准；阻抗为 IPC-2141 近似，外层约 ±8%、内层/6层约 ±12%，未含阻焊/过孔/蚀刻。',
					'',
				];
				for (const p of state.pairs) {
					const impErr = p.z == null ? null : ((p.z - p.target) / p.target) * 100;
					lines.push(
						`[${({ pass: '通过', warn: '建议复核', fail: '高风险' })[p.status]}] ${p.name}  ${p.pos} / ${p.neg}`,
						`  类别 ${p.group || '通用'} · 接口 ${p.interface} · 目标 ${p.target}Ω · 估算 ${p.z == null ? '—' : p.z.toFixed(1)}Ω ±${p.uncertainty}% (${impErr == null ? '—' : (impErr > 0 ? '+' : '') + impErr.toFixed(1) + '%'})`,
						`  长度差 ${p.delta == null ? '—' : fmt(p.delta) + 'mil'} / 阈值 ${fmt(p.tol)}mil · 间距 ${p.spacing.typ == null ? '—' : fmt(p.spacing.min) + '–' + fmt(p.spacing.max) + 'mil'}`,
					`  依据：${p.standard || '通用差分规则'}`,
					);
					for (const issue of p.issues) lines.push(`  - ${issue.text}`);
					if (p.rec) lines.push(`  建议：线宽 ${p.rec.w.toFixed(1)}mil / 间距 ${p.rec.s.toFixed(1)}mil，预估 ${p.rec.z.toFixed(1)}Ω`);
				}
				return lines.join('\n');
			}

			function exportReport() {
				const text = reportText();
				const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
				const url = URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'diffpair-report.txt';
				document.body.appendChild(a);
				a.click();
				a.remove();
				setTimeout(() => URL.revokeObjectURL(url), 1000);
				toast('报告已导出');
			}

			function exportCsv() {
				const rows = [['差分对', '正网络', '负网络', '接口', '类别', '标准依据', '目标阻抗', '估算阻抗', '模型不确定度%', '偏差%', '长度差mil', '间距min', '间距max', '状态', '问题']];
				for (const p of state.pairs) {
					const impErr = p.z == null ? '' : (((p.z - p.target) / p.target) * 100).toFixed(2);
					rows.push([
						p.name,
						p.pos,
						p.neg,
						p.interface,
						p.group || '通用',
						p.standard || '',
						p.target,
						p.z == null ? '' : p.z.toFixed(2),
						p.uncertainty,
						impErr,
						p.delta == null ? '' : p.delta.toFixed(2),
						p.spacing.min == null ? '' : p.spacing.min.toFixed(2),
						p.spacing.max == null ? '' : p.spacing.max.toFixed(2),
						({ pass: '通过', warn: '建议复核', fail: '高风险' })[p.status],
						p.issues.map((i) => i.text).join(' | '),
					]);
				}
				const csv = '\ufeff' + rows.map((row) => row.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
				const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
				const a = document.createElement('a');
				a.href = URL.createObjectURL(blob);
				a.download = 'diffpair-compliance.csv';
				a.click();
				setTimeout(() => URL.revokeObjectURL(a.href), 1000);
				toast('CSV 已导出');
			}

			/* ---------- 参考平面 / 回流路径检查 ---------- */

			const GROUND_RE = /^(A?GND|DGND|PGND|EGND|SGND|GNDPWR|GNDA|GNDD|GND)$/i;
			const HIGH_SPEED_RE = /(USB|TX|RX|DP|DM|PCIE|PCIE|ETH|ENET|MDI|HDMI|LVDS|MIPI|CSI|DSI|SATA|DDR|CLK|CAN|RS485|RS422)/i;

			function isGroundName(name) {
				return GROUND_RE.test(String(name || '').trim());
			}

			function isHighSpeedNet(name) {
				if (!name || isGroundName(name)) return false;
				if (POWER_GROUND.test(name)) return false;
				return HIGH_SPEED_RE.test(name);
			}

			function normGeomPoint(value) {
				return Number(value) / 10;
			}

			function extractRings(raw) {
				let p = raw;
				if (p && p.complexPolygon) p = p.complexPolygon;
				if (p && p.polygon) p = p.polygon;
				if (p && p.path) p = p.path;
				if (!Array.isArray(p) || !p.length) return [];
				if (Array.isArray(p[0])) return p.filter((ring) => Array.isArray(ring) && ring.length >= 2);
				return [p];
			}

			function ringToPoints(ring) {
				const points = [];
				if (!Array.isArray(ring) || !ring.length) return points;
				if (ring[0] === 'R') {
					const x = normGeomPoint(ring[1]);
					const y = normGeomPoint(ring[2]);
					const w = normGeomPoint(ring[3]);
					const h = normGeomPoint(ring[4]);
					const rot = (Number(ring[5]) || 0) * Math.PI / 180;
					const cx = x + w / 2;
					const cy = y + h / 2;
					const corners = [
						[x, y],
						[x + w, y],
						[x + w, y + h],
						[x, y + h],
					];
					for (const [px, py] of corners) {
						const dx = px - cx;
						const dy = py - cy;
						points.push([cx + dx * Math.cos(rot) - dy * Math.sin(rot), cy + dx * Math.sin(rot) + dy * Math.cos(rot)]);
					}
					return points;
				}
				let i = 0;
				while (i < ring.length) {
					const token = ring[i];
					if (typeof token === 'number') {
						if (Number.isFinite(ring[i + 1])) points.push([normGeomPoint(token), normGeomPoint(ring[i + 1])]);
						i += 2;
					} else if (token === 'L' || token === 'M') {
						i += 1;
						if (Number.isFinite(ring[i]) && Number.isFinite(ring[i + 1])) points.push([normGeomPoint(ring[i]), normGeomPoint(ring[i + 1])]);
						i += 2;
					} else {
						i += 1;
					}
				}
				return points;
			}

			function pointInRing(x, y, ring) {
				let inside = false;
				for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
					const xi = ring[i][0];
					const yi = ring[i][1];
					const xj = ring[j][0];
					const yj = ring[j][1];
					if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) inside = !inside;
				}
				return inside;
			}

			function pointInRings(x, y, rings) {
				let inside = false;
				for (const ring of rings) {
					if (ring.length >= 3 && pointInRing(x, y, ring)) inside = !inside;
				}
				return inside;
			}

			async function collectGroundGeometry() {
				const pours = await eda.pcb_PrimitivePour.getAll().catch(() => []);
				const poured = await eda.pcb_PrimitivePoured.getAll().catch(() => []);
				const pourById = new Map();
				for (const p of pours) {
					if (p && p.primitiveId) pourById.set(p.primitiveId, p);
				}
				const byLayer = new Map();
				const add = (layer, rings, label) => {
					if (!rings.length) return;
					if (!byLayer.has(layer)) byLayer.set(layer, []);
					byLayer.get(layer).push({ rings, label });
				};
				for (const item of poured) {
					const source = pourById.get(item.pourPrimitiveId);
					if (!source || !isGroundName(source.net)) continue;
					const fills = Array.isArray(item.pourFills) ? item.pourFills : [];
					for (const fill of fills) {
						if (fill && fill.fill === false) continue;
						const raw = fill && fill.path ? fill.path : fill;
						const rings = extractRings(raw).map(ringToPoints).filter((r) => r.length >= 3);
						add(source.layer, rings, source.pourName || source.net);
					}
				}
				if (!poured.length) {
					for (const source of pours) {
						if (!source || !isGroundName(source.net)) continue;
						const rings = extractRings(source.complexPolygon).map(ringToPoints).filter((r) => r.length >= 3);
						add(source.layer, rings, source.pourName || source.net);
					}
				}
				return byLayer;
			}

			function chooseReferenceLayer(signalLayer, stackLayers, groundLayers) {
				if (!groundLayers.size) return null;
				const index = stackLayers.findIndex((l) => l.layerId === signalLayer);
				if (index < 0) return groundLayers.values().next().value;
				const candidates = [];
				for (const layer of groundLayers) {
					const gi = stackLayers.findIndex((l) => l.layerId === layer);
					if (gi < 0) continue;
					candidates.push({ layer, gi, delta: gi - index });
				}
				if (!candidates.length) return groundLayers.values().next().value;
				candidates.sort((a, b) => {
					const da = Math.abs(a.delta);
					const db = Math.abs(b.delta);
					if (da !== db) return da - db;
					return (a.delta < 0 ? 1 : 0) - (b.delta < 0 ? 1 : 0);
				});
				return candidates[0].layer;
			}

			function bind() {
				$('rescanBtn').addEventListener('click', scan);
				$('applyBtn').addEventListener('click', applyPairs);
				$('ruleBtn').addEventListener('click', applyRule);
				$('copyBtn').addEventListener('click', exportReport);
				$('csvBtn').addEventListener('click', exportCsv);
				$('onlyBad').addEventListener('change', renderAll);
				$('showConfigured').addEventListener('change', renderAll);
				$('stackSrc').addEventListener('change', () => {
					const src = $('stackSrc').value;
					if (state.stackSrc === 'manual') state.manual = { h: $('h').value, er: $('er').value, t: $('t').value };
					if (src === 'manual' && state.manual) {
						$('h').value = state.manual.h;
						$('er').value = state.manual.er;
						$('t').value = state.manual.t;
					}
					if (src === 'eda' && state.stackSrc !== 'eda') {
						state.layerInfo = new Map();
						state.stackup = null;
					}
					$('jlcField').style.display = src === 'jlc' ? '' : 'none';
					$('presetField').style.display = src === 'manual' ? '' : 'none';
					if (src === 'jlc') applyJlcStack();
					updateStackNote();
					try {
						readParams();
						recompute();
					} catch (err) {
						toast(err.message);
					}
				});
				$('jlcStack').addEventListener('change', () => {
					$('stackSrc').value = 'jlc';
					$('jlcField').style.display = '';
					$('presetField').style.display = 'none';
					applyJlcStack();
					updateStackNote();
					try {
						readParams();
						recompute();
					} catch (err) {
						toast(err.message);
					}
				});
				$('preset').addEventListener('change', () => {
					const preset = $('preset').value;
					if (preset === '2') {
						$('h').value = '0.12';
						$('er').value = '4.2';
					} else if (preset === '4') {
						$('h').value = '0.10';
						$('er').value = '4.3';
					}
					try {
						readParams();
						recompute();
					} catch (err) {
						toast(err.message);
					}
				});
				for (const id of ['h', 'er', 't', 'tol', 'swing']) {
					$(id).addEventListener('change', () => {
						$('preset').value = 'custom';
						try {
							readParams();
							recompute();
						} catch (err) {
							toast(err.message);
						}
					});
				}
				for (const id of ['ruleWidth', 'ruleGap']) {
					$(id).addEventListener('change', () => {
						try {
							readParams();
						} catch (err) {
							toast(err.message);
						}
					});
				}
			}

			/* ---------- 演示数据（浏览器直接打开时） ---------- */

			function mockEda() {
				const L = (net, layer, x1, y1, x2, y2, width) => ({
					getState_Net: () => net,
					getState_Layer: () => layer,
					getState_StartX: () => x1,
					getState_StartY: () => y1,
					getState_EndX: () => x2,
					getState_EndY: () => y2,
					getState_LineWidth: () => width || 6,
				});
				const nets = ['USB_DP', 'USB_DM', 'USB3_TX_P', 'USB3_TX_N', 'USB3_RX_P', 'USB3_RX_N', 'ETH_TX_P', 'ETH_TX_N', 'ETH_RX_P', 'ETH_RX_N', 'RS485_P', 'RS485_N', 'DDR_CLK_P', 'DDR_CLK_N', 'PCIE_TX_P', 'PCIE_TX_N', 'CAN_H', 'CAN_L', 'GND', 'VCC'];
				const lines = [
					L('USB_DP', 1, 1000, 1000, 1600, 1000),
					L('USB_DM', 1, 1000, 1012, 1600, 1012),
					L('USB3_TX_P', 1, 1000, 1100, 1600, 1100),
					L('USB3_TX_N', 1, 1000, 1112, 1580, 1112),
					L('USB3_RX_P', 1, 1000, 1200, 1600, 1200),
					L('USB3_RX_N', 1, 1000, 1212, 1600, 1212),
					L('ETH_TX_P', 1, 1000, 1300, 1800, 1300),
					L('ETH_TX_N', 1, 1000, 1312, 1800, 1312),
					L('ETH_RX_P', 1, 1000, 1400, 1800, 1400),
					L('ETH_RX_N', 1, 1000, 1412, 1800, 1412),
					L('RS485_P', 1, 1000, 1500, 1500, 1500),
					L('RS485_N', 1, 1000, 1512, 1500, 1512),
					L('DDR_CLK_P', 1, 1000, 1600, 1600, 1600),
					L('DDR_CLK_N', 1, 1000, 1612, 1600, 1612),
					L('PCIE_TX_P', 1, 1000, 1700, 1500, 1700),
					L('PCIE_TX_N', 1, 1000, 1712, 1500, 1712),
					L('CAN_H', 1, 1000, 1800, 1400, 1800),
					L('CAN_L', 1, 1000, 1812, 1400, 1812),
				];
				const pairs = [{ name: 'USB', positiveNet: 'USB_DP', negativeNet: 'USB_DM' }];
				return {
					pcb_Net: {
						getAllNetsName: async () => nets,
						highlightNet: async () => true,
						unhighlightNet: async () => true,
					},
					pcb_PrimitiveLine: { getAll: async () => lines },
					pcb_Drc: {
						getAllDifferentialPairs: async () => pairs,
						createDifferentialPair: async (name, pos, neg) => {
							pairs.push({ name, positiveNet: pos, negativeNet: neg });
						},
						getCurrentRuleConfiguration: async () => ({
							name: '演示规则',
							config: {
								Physics: {
									'Differential Pair': {
										differentialPair: {
											unit: 'mm',
											form: {
												unit: 'mm',
												strokeWidthTables: { data: { 1: { minValue: 0.127, defaultValue: 0.254, maxValue: 2.54 } } },
												diffPairSpacingTables: { data: { 1: { minValue: 0.1524, defaultValue: 0.1524, maxValue: 1.27 } } },
												toleranceUnit: 'mm',
												differentailPairLenTolerMax: 0.254,
											},
										},
									},
								},
							},
						}),
						overwriteCurrentRuleConfiguration: async () => true,
					},
					pcb_Document: { save: async () => true },
				};
			}

			async function init() {
				state.hMm = 0.12;
				state.tMm = 0.035;
				state.stackSrc = 'manual';
				populateJlcStacks();
				updateStackNote();
				state.hMil = state.hMm / 0.0254;
				state.tMil = state.tMm / 0.0254;
				state.er = 4.2;
				state.manual = { h: '0.1200', er: '4.200', t: '0.0350' };
				state.tol = 5;
				state.swingTol = 2;
				state.segments = new Map();
				bind();
				if (!window.eda) window.eda = mockEda();
				try {
					readParams();
				} catch (err) {
					/* 使用默认值 */
				}
				await scan();
			}

			init();
		
			const impMask = $('impMask');
			const openImp = () => impMask.classList.add('show');
			const closeImp = () => impMask.classList.remove('show');
			$('impBtn').addEventListener('click', openImp);
			$('impClose').addEventListener('click', closeImp);
			$('impOk').addEventListener('click', closeImp);
			impMask.addEventListener('click', (event) => {
				if (event.target === impMask) closeImp();
			});

	