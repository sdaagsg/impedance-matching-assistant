/**
 * 差分对合规官 - 扩展入口
 *
 * 入口只负责打开/关闭 iframe。业务逻辑全部运行在 iframe 内，
 * 这样可以热更新界面，也避免扩展入口与 EDA 主线程耦合。
 */
var edaEsbuildExportName = (() => {
	function openDiffPairInspector() {
		eda.sys_IFrame.openIFrame('/iframe/index.html', 1280, 820, 'diffpair-inspector', {
			title: '差分对合规官',
			maximizeButton: true,
			minimizeButton: true,
			grayscaleMask: true,
		});
	}

	function aboutDiffPairInspector() {
		eda.sys_Dialog.showInformationMessage(
			'差分对合规官 v1.0.1\n识别 · 阻抗 · 长度差 · 间距一致性\n\n识别只是入口，合规才是目的。',
			'关于差分对合规官',
		);
	}

	function activate() {
		// 菜单按需加载，无需开机初始化。
	}

	return {
		activate,
		openDiffPairInspector,
		aboutDiffPairInspector,
	};
})();
