import {parseCSV,parseXLSX,validRow} from './ingestion.js';
if(typeof window.pmInstallLibraries!=='function')throw new Error('Ponte legada indisponível');
window.pmInstallLibraries({parseCSV,parseXLSX,validRow});

import {createVisuals} from './visuals.js';
if(typeof window.pmInstallVisuals==='function')window.pmInstallVisuals(createVisuals());

import {mountSQL} from './sql-workbench.js';
if(typeof window.pmInstallSQL==='function')window.pmInstallSQL(mountSQL);
