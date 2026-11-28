/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { registerThemingParticipant } from '../../platform/theme/common/themeService.js';

/**
 * Landing-page wash from DevTechAi.Org: warm cream (emblem sheen), cool gray-blue,
 * then navy and maroon pools. One fixed gradient so the editor, side bar, and
 * shell read as a single surface instead of flat white cards.
 */
const dtaPageGradient = [
	'radial-gradient(ellipse at 16% 24%, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0) 46%)',
	'radial-gradient(ellipse at 94% 4%, rgba(255, 179, 71, 0.55) 0%, rgba(242, 140, 27, 0) 36%)',
	'radial-gradient(ellipse at 100% 80%, rgba(27, 58, 122, 0.28) 0%, rgba(13, 31, 77, 0.1) 40%, rgba(8, 21, 56, 0) 68%)',
	'radial-gradient(ellipse at 54% 100%, rgba(139, 16, 32, 0.18) 0%, rgba(163, 23, 43, 0) 46%)',
	'linear-gradient(115deg, #f6f1e6 0%, #eef1f7 40%, #d7e2f2 100%)',
].join(', ');

const dtaNavyGradient = 'linear-gradient(180deg, #1b3a7a 0%, #0d1f4d 58%, #081538 100%)';
const dtaStatusGradient = 'linear-gradient(90deg, #a3172b 0%, #8b1020 22%, #0f1f4b 68%, #081538 100%)';

registerThemingParticipant((theme, collector) => {
	if (theme.label !== 'DevTechAi Light') {
		return;
	}

	collector.addRule(`
		.monaco-workbench.vs,
		.monaco-workbench.vs.floating-panels,
		.monaco-workbench.vs.floating-panels > .monaco-grid-view {
			background-color: #d5e0f0 !important;
			background-image: ${dtaPageGradient} !important;
			background-attachment: fixed !important;
			background-repeat: no-repeat !important;
		}

		.monaco-workbench.vs .part.titlebar,
		.monaco-workbench.vs .part.editor,
		.monaco-workbench.vs .part.editor .editor-group-container,
		.monaco-workbench.vs .part.editor .editor-group-container > .title,
		.monaco-workbench.vs .part.editor .editor-container,
		.monaco-workbench.vs .part.editor .monaco-editor,
		.monaco-workbench.vs .part.editor .monaco-editor .lines-content.monaco-editor-background,
		.monaco-workbench.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel),
		.monaco-workbench.modern-ui.floating-panels.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel),
		.monaco-workbench.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel) .monaco-pane-view,
		.monaco-workbench.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel) .pane,
		.monaco-workbench.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel) .pane-body,
		.monaco-workbench.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel) .monaco-list,
		.monaco-workbench.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel) .monaco-list .monaco-list-rows,
		.monaco-workbench.modern-ui.vs :is(.part.sidebar, .part.auxiliarybar, .part.panel) .monaco-pane-view .pane > .pane-header {
			background-color: transparent !important;
			background-image: none !important;
		}

		.monaco-workbench.vs .part.activitybar {
			background-color: #0d1f4d !important;
			background-image: ${dtaNavyGradient} !important;
		}

		.monaco-workbench.vs .part.statusbar {
			background-color: #0f1f4b !important;
			background-image: ${dtaStatusGradient} !important;
		}

		.monaco-workbench.vs .part.editor .tabs-container > .tab.active,
		.monaco-workbench.vs .part.editor .tabs-container > .tab.selected {
			background-color: #fff6ea !important;
			background-image: linear-gradient(180deg, #fff8ef 0%, #f3e4cc 100%) !important;
		}
	`);
});
