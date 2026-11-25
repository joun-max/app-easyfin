// ─────────────────────────────────────────────────────────────────────────────
// Kundenansicht → Projekte.
//
// AUFTRAG (Martin, 29.07.26, wörtlich):
//   „überarbeite die Projektübersicht in der Kundenansicht, hier sollten wir
//    eine Kacheloptik der Projekte führen, und wenn man die kachel öffnet
//    sieht man alle mit dem projekt verbundenen cases"
//   „ein Projekt sollte möglichst mit einem Objekt aus easyimmo verbunden
//    sein, und automatisch ein expose erzeugen"
//
// VORHER: schlichte Tabelle (Adresse · Art der Immobilie · Erstellt am · Papierkorb)
//         plus zwei fest verdrahtete Beispielzeilen im Modul (createData/rows),
//         die nie gerendert wurden.
// JETZT:  Kachelraster (views/pages/customers/projekte/ProjektRaster.jsx).
//         Anlage-Drawer und Löschdialog bleiben unverändert.
//
// Diese Seite bleibt Eigentümerin der Projektliste (ListProjects/RemoveProject);
// alles Weitere (Fälle, EasyImmo-Verknüpfung, Exposé) liegt im Raster.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { Button, Stack, Typography, Drawer, IconButton, Box } from '@mui/material';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import AlertDialog from '@/views/components/AlertDialog';
import { Icon } from '@iconify/react';
import AddNewProject from '@/views/components/forms/AddNewProject';
import { ListProjects, RemoveProject } from '@/services/api/private/Customer';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import Image from 'next/image';
import NoRecord from '@/images/NoRecord.jpg';

import { useAuth } from '@/hooks/useAuth';
import ProjektRaster from '@/views/pages/customers/projekte/ProjektRaster';
// Projekt-Objekte der Objekt-Zentrale (Martin 12.08.2026: „jetzt fehlen bei
// mirani die ganzen projekte") — Vorhaben aus den EasyFin-Fällen ohne manuell
// angelegtes Suite-Projekt. Seit 21.08.2026 KEIN eigenes Raster mehr: sie
// laufen als Kacheln in „Geplante Projekte" mit (ProjektRaster, Prop
// `plaketten`), damit es nur EINE Projektansicht gibt.
import { kundenobjekteLaden } from '@/moduleNativ/vertraege/datenquelle';

function Projects(props) {
  const { user } = useAuth();
  const [sideDrawer, setSideDrawer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [reload, setReload] = useState(false);
  const [deleteAlert, setDeleteAlert] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [customerNotFound, setCustomerNotFound] = useState(false);
  // Projekt-Objekte der Objekt-Zentrale (art 'projekt') — best effort: ohne
  // Importlauf bleibt die Liste leer, der Reiter Bestandsobjekte befüllt sie.
  const [fallProjekte, setFallProjekte] = useState([]);

  useEffect(() => {
    if (!props.id) return;
    kundenobjekteLaden(props.id)
      .then((d) => setFallProjekte((d?.objekte ?? []).filter((o) => o.art === 'projekt')))
      .catch(() => {});
  }, [props.id, reload]);

  const openDeleteAlert = (project) => {
    setProjectToDelete(project);
    setDeleteAlert(true);
  };
  const closeDeleteAlert = () => {
    setProjectToDelete(null);
    setDeleteAlert(false);
  };

  useEffect(() => {
    if (props.id) {
      getProjects();
    }
  }, [reload, props.id]);

  const getProjects = async () => {
    setLoading(true);
    try {
      let res = await ListProjects(props.id);
      if (res && res.success) {
        setProjects(Array.isArray(res.data?.projects) ? res.data.projects : []);
      } else {
        // Vorher stand hier `profile.status` — eine undefinierte Variable, die
        // den Catch-Block auslöste und den 409-Fall (Kunde nicht gefunden) still
        // verschluckte.
        if (res?.status === 409) {
          setCustomerNotFound(true);
        }
      }
    } catch (error) {
      toast.error('Projekte konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSideDrawer(false);
  };
  const handleOpen = () => {
    setSideDrawer(true);
  };

  const removeProject = async () => {
    setLoading(true);
    try {
      let res = await RemoveProject(props.id, projectToDelete._id);
      if (res && res.success) {
        closeDeleteAlert();
        setProjects((prev) => prev.filter((add) => projectToDelete._id !== add._id));
      } else {
        toast.error('Failed to delete project');
      }
    } catch (error) {
      toast.error(error?.message || String(error));
    } finally {
      setLoading(false);
    }
  };

  if (customerNotFound) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center"
        gap={4}>
        <Box>
          <Image src={NoRecord} alt="no-record" width="200" height="200" />
        </Box>
        <Typography variant="h6">
          <Translations text="CUSTOMERS.CUSTOMER_NOT_FOUND" />
        </Typography>
      </Stack>
    );
  }

  return (
    <>
      <CustomerLayout id={props.id}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography as="h5" variant="h5">
              <Translations text="CUSTOMERS.PROJECTS.TITLE" />
            </Typography>
            <Typography as="p" sx={{ fontSize: '13px', color: 'text.secondary', mt: 0.5 }}>
              Ein Projekt je Objekt — die Kachel öffnen zeigt alle verbundenen Vorgänge.
            </Typography>
          </Box>
          <Button variant="contained" onClick={handleOpen}>
            <Icon icon="ic:round-plus" width={25} />
            <Translations text="CUSTOMERS.PROJECTS.NEW_PROJECT" />
          </Button>
        </Stack>

        {/* Zusammenführung 21.08.2026 (Martin): die Vorhaben aus den EasyFin-
            Fällen stehen nicht mehr in einem eigenen Raster darunter, sondern
            laufen als normale Kacheln in „Geplante Projekte" mit — inklusive
            Plakette, Besitzstatus und Eigentümer. Doppelte Adressen fängt
            ProjektRaster ab. */}
        <ProjektRaster
          kundeId={props.id}
          projekte={projects}
          projekteLaden={loading}
          betreuerName={user?.name || ''}
          plaketten={fallProjekte}
          aufLoeschen={(kachel) => openDeleteAlert(kachel.roh ?? kachel)}
        />

        {/* Projekt-Anlage (unverändert) */}
        <Drawer
          anchor="right"
          open={sideDrawer}
          onClose={handleClose}
          sx={{
            '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
          }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
            <Typography variant="h6" fontWeight={600}>
              <Translations text="CUSTOMERS.PROJECTS.NEW_PROJECT" />
            </Typography>
            <IconButton size="small" onClick={handleClose}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 32 32">
                <path
                  fill="currentColor"
                  d="M17.414 16L24 9.414L22.586 8L16 14.586L9.414 8L8 9.414L14.586 16L8 22.586L9.414 24L16 17.414L22.586 24L24 22.586z"></path>
              </svg>
            </IconButton>
          </Stack>
          <AddNewProject id={props.id} setReload={setReload} close={handleClose} />
        </Drawer>
      </CustomerLayout>
      <AlertDialog
        save={removeProject}
        open={deleteAlert}
        close={closeDeleteAlert}
        title={<Translations text="CUSTOMERS.PROJECTS.DELETE_CONFIRM_TITLE" />}
        content={<Translations text="CUSTOMERS.PROJECTS.DELETE_CONFIRM_CONTENT" />}
      />
      <ToastContainer position="bottom-left" autoClose={5000} />
    </>
  );
}

export default Projects;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
