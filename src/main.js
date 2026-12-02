import {parseCSV,parseXLSX,validRow} from './ingestion.js';
if(typeof window.pmInstallLibraries!=='function')throw new Error('Ponte legada indisponível');
window.pmInstallLibraries({parseCSV,parseXLSX,validRow});

import {createVisuals} from './visuals.js';
if(typeof window.pmInstallVisuals==='function')window.pmInstallVisuals(createVisuals());

import {mountSQL} from './sql-workbench.js';
if(typeof window.pmInstallSQL==='function')window.pmInstallSQL(mountSQL);

import {createKnowledgeIndex} from './knowledge-search.js';
import {correlate} from './correlation-contract.js';
import {mountGraph} from './correlation-graph.js';
if(typeof window.pmInstallKnowledge==='function')window.pmInstallKnowledge({index:createKnowledgeIndex(),correlate,mountGraph});

import {mountHistory} from './history-ui.js';
import {makeSnapshot} from './history-contract.js';
if(typeof window.pmInstallHistory==='function')window.pmInstallHistory({mountHistory,makeSnapshot});
