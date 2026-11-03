// ─────────────────────────────────────────────────────────────────────────────
// Kebab-Menü der Aktenleiste — Nativ-Port von toggleCtxMenu / closeCtxMenu
// (easybaufi-workflow.html 2003–2030, 7435–7445).
//
// Bündelt die Abschluss-Aktionen an EINER Stelle. Einträge, für die die Suite
// bereits eine Umsetzung im Klassisch-Zweig hat (Export to Europace, Stage
// change, Ereignisse, Export List, Archive, Delete), werden als Callbacks
// durchgereicht — dieses Modul baut sie NICHT nach, es macht sie in der
// Pro-Ansicht nur erreichbar. Fehlt ein Callback, wird der Eintrag
// ausgeblendet statt tot angezeigt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Divider, IconButton, ListItemIcon, Menu, MenuItem, Tooltip } from '@mui/material';
import { Icon } from '@iconify/react';

function Eintrag({ icon, label, onClick, schliessen, farbe }) {
  if (typeof onClick !== 'function') return null;
  return (
    <MenuItem
      onClick={() => {
        schliessen();
        onClick();
      }}
      sx={{ fontSize: 13.5, color: farbe }}>
      <ListItemIcon sx={{ minWidth: 30, color: farbe }}>
        <Icon icon={icon} width={17} />
      </ListItemIcon>
      {label}
    </MenuItem>
  );
}

export default function AbschlussMenue({
  onExportEuropace,
  onExportProhyp,
  onExportListe,
  onStageWechsel,
  onSelbstauskunft,
  onSelbstauskunftSignatur,
  onUnterlagenliste,
  onSignatur,
  onObjektunterlagen,
  onEinreichungsschreiben,
  onEreignisse,
  onPraesentation,
  onArchivieren,
  onLoeschen
}) {
  const [anker, setAnker] = useState(null);
  const schliessen = () => setAnker(null);

  return (
    <>
      <Tooltip title="Abschluss-Aktionen">
        <IconButton size="small" onClick={(e) => setAnker(e.currentTarget)}>
          <Icon icon="tabler:dots-vertical" width={18} />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anker} open={!!anker} onClose={schliessen}>
        <Eintrag
          icon="tabler:cloud-upload"
          label="Export to Europace"
          onClick={onExportEuropace}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:cloud-upload"
          label="Export zu Prohyp"
          onClick={onExportProhyp}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:list-details"
          label="Export List"
          onClick={onExportListe}
          schliessen={schliessen}
        />
        <Eintrag
          icon="icon-park-outline:switch"
          label="Status ändern"
          onClick={onStageWechsel}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:history"
          label="Ereignisse"
          onClick={onEreignisse}
          schliessen={schliessen}
        />
        <Divider />
        <Eintrag
          icon="teenyicons:pdf-outline"
          label="Neue Selbstauskunft"
          onClick={onSelbstauskunft}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:signature"
          label="Online-Selbstauskunft zur Signatur"
          onClick={onSelbstauskunftSignatur}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:mail-forward"
          label="Einreichungsschreiben"
          onClick={onEinreichungsschreiben}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:signature"
          label="Unterschrift einholen"
          onClick={onSignatur}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:file-search"
          label="Objektunterlagen bestellen"
          onClick={onObjektunterlagen}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:folder"
          label="Unterlagenliste (EasyDocs)"
          onClick={onUnterlagenliste}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:presentation"
          label="Angebotspräsentation"
          onClick={onPraesentation}
          schliessen={schliessen}
        />
        <Divider />
        <Eintrag
          icon="tabler:archive"
          label="Archive"
          onClick={onArchivieren}
          schliessen={schliessen}
        />
        <Eintrag
          icon="tabler:trash"
          label="Delete"
          onClick={onLoeschen}
          schliessen={schliessen}
          farbe="#DC2626"
        />
      </Menu>
    </>
  );
}
