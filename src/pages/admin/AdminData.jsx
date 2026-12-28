import { useRef, useState } from 'react';
import Icon from '../../lib/icons.jsx';
import { ReactiveButton, StaggerGrid, StaggerItem } from '../../components/Motion.jsx';
import { AdminToast, ConfirmDialog, useToast } from './AdminUi.jsx';
import { exportData, importData, resetData, useStore } from '../../data/store.js';
import { ENQUIRY_STATUSES } from '../../data/seed.js';

export default function AdminData() {
  const { listings, enquiries, saved, views } = useStore();
  const { toast, showToast } = useToast();
  const [pendingImport, setPendingImport] = useState(null);
  const [importError, setImportError] = useState('');
  const [importDone, setImportDone] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const fileRef = useRef(null);

  const live = listings.filter((l) => l.status === 'live').length;
  const drafts = listings.length - live;
  const viewTotal = Object.values(views).reduce((sum, n) => sum + (Number(n) || 0), 0);

  function handleExport() {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const stamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `emar-properties-demo-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup downloaded as a JSON file.');
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportDone('');
    try {
      const text = await file.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        setPendingImport(null);
        setImportError('That file is not valid JSON. Check the file and try again.');
        return;
      }
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.listings)) {
        setPendingImport(null);
        setImportError('This file does not contain a listings array. Use a backup exported from this console.');
        return;
      }
      setPendingImport({
        fileName: file.name,
        text,
        listings: parsed.listings.length,
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries.length : 0,
      });
    } catch {
      setPendingImport(null);
      setImportError('The file could not be read. Try again with a smaller JSON file.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function confirmImport() {
    if (!pendingImport) return;
    const result = importData(pendingImport.text);
    if (!result.ok) {
      setPendingImport(null);
      setImportError(result.error);
      return;
    }
    setPendingImport(null);
    setImportError('');
    setImportDone(`Imported ${result.listings} listings and ${result.enquiries} enquiries. The public site now shows the imported data.`);
    showToast('Import complete.');
  }

  function confirmReset() {
    resetData();
    setResetOpen(false);
    setPendingImport(null);
    setImportError('');
    setImportDone('');
    showToast('Demo data reset to the default showcase.');
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="eyebrow">Data</p>
          <h1 className="admin-title">Backup, import and reset</h1>
          <p className="admin-sub">
            The whole demo lives in this browser through localStorage. Export a backup before you clear site data or
            move to another device.
          </p>
        </div>
      </header>

      <StaggerGrid as="section" className="stat-cards stat-cards-4" aria-label="Stored data summary">
        <StaggerItem className="stat-card stat-card-static">
          <span className="stat-value">{listings.length}</span>
          <span className="stat-label">Listings stored</span>
          <span className="stat-note">
            {live} live, {drafts} draft
          </span>
        </StaggerItem>
        <StaggerItem className="stat-card stat-card-static">
          <span className="stat-value">{enquiries.length}</span>
          <span className="stat-label">Enquiries stored</span>
          <span className="stat-note">
            {enquiries.filter((e) => ENQUIRY_STATUSES.some((s) => s.id === e.status && e.status === 'new')).length} new
          </span>
        </StaggerItem>
        <StaggerItem className="stat-card stat-card-static">
          <span className="stat-value">{saved.length}</span>
          <span className="stat-label">Saved shortlist items</span>
          <span className="stat-note">In this browser</span>
        </StaggerItem>
        <StaggerItem className="stat-card stat-card-static">
          <span className="stat-value">{viewTotal}</span>
          <span className="stat-label">Recorded listing views</span>
          <span className="stat-note">Across all listings</span>
        </StaggerItem>
      </StaggerGrid>

      <div className="data-grid">
        <section className="admin-card">
          <span className="data-icon">
            <Icon name="download" size={22} />
          </span>
          <h2 className="admin-card-title">Export all data</h2>
          <p className="admin-card-sub">
            Download one JSON file containing listings, enquiries, saved shortlist, view counts, settings and rates. Use
            it as a backup or as the starting point for a real backend.
          </p>
          <ReactiveButton type="button" className="btn btn-primary btn-sm" onClick={handleExport}>
            <Icon name="download" size={17} />
            <span>Download JSON backup</span>
          </ReactiveButton>
        </section>

        <section className="admin-card">
          <span className="data-icon">
            <Icon name="upload" size={22} />
          </span>
          <h2 className="admin-card-title">Import JSON</h2>
          <p className="admin-card-sub">
            Load a backup exported from this console. Importing replaces every listing, enquiry and setting currently
            stored in this browser.
          </p>
          <label className="btn btn-outline btn-sm file-btn" htmlFor="data-file">
            <Icon name="upload" size={17} />
            <span>Choose JSON file</span>
          </label>
          <input
            ref={fileRef}
            id="data-file"
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={handleFile}
          />
          {importError && (
            <p className="field-error data-message" role="alert">
              {importError}
            </p>
          )}
          {importDone && (
            <p className="data-success data-message" role="status">
              <Icon name="check" size={16} />
              <span>{importDone}</span>
            </p>
          )}
          {pendingImport && (
            <div className="import-confirm" role="region" aria-label="Confirm import">
              <p>
                <strong>{pendingImport.fileName}</strong> contains {pendingImport.listings} listings and{' '}
                {pendingImport.enquiries} enquiries. Importing will replace all {listings.length} listings and{' '}
                {enquiries.length} enquiries currently stored.
              </p>
              <div className="btn-row">
                <ReactiveButton type="button" className="btn btn-primary btn-sm" onClick={confirmImport}>
                  Import and replace
                </ReactiveButton>
                <ReactiveButton type="button" className="btn btn-outline btn-sm" onClick={() => setPendingImport(null)}>
                  Cancel
                </ReactiveButton>
              </div>
            </div>
          )}
        </section>

        <section className="admin-card data-danger">
          <span className="data-icon">
            <Icon name="database" size={22} />
          </span>
          <h2 className="admin-card-title">Reset to default demo data</h2>
          <p className="admin-card-sub">
            Restore the original 20 listings, six sample enquiries, three saved homes and default settings. Anything you
            have added or changed in this browser will be lost.
          </p>
          <ReactiveButton
            type="button"
            className="btn btn-outline btn-sm btn-danger-outline"
            onClick={() => setResetOpen(true)}
          >
            <Icon name="database" size={17} />
            <span>Reset demo data</span>
          </ReactiveButton>
        </section>
      </div>

      <section className="admin-card admin-card-soft">
        <h2 className="admin-card-title">How persistence works</h2>
        <p className="admin-card-sub">
          All data is saved under the localStorage key <code>emar_demo_store_v1</code>. Each browser and device keeps
          its own copy, so a change made on one device does not appear on another. When the real backend is ready,
          replace the functions in <code>src/data/store.js</code> with API calls and keep the same page components.
        </p>
      </section>

      <ConfirmDialog
        open={resetOpen}
        title="Reset to the default demo data?"
        confirmLabel="Reset everything"
        cancelLabel="Keep my data"
        onConfirm={confirmReset}
        onCancel={() => setResetOpen(false)}
      >
        <p>
          All {listings.length} listings, {enquiries.length} enquiries, saved homes, view counts and settings in this
          browser will be replaced with the original demo content. This cannot be undone. Export a backup first if you
          want to keep your changes.
        </p>
      </ConfirmDialog>

      <AdminToast toast={toast} />
    </>
  );
}
