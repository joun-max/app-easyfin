import React, { useState } from 'react';
import styles from '@/styles/components/Ep2UploadModal.module.css';
import { useSelector } from 'react-redux';
import { Box, Button, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import clsx from 'clsx';
import { uploadDocumentEP2Api } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';
import { CheckCircle, Error } from '@mui/icons-material';

function Ep2UploadModal({ close, id, activeOffer, activeOfferDetails }) {
  const customerDocumentList = useSelector((state) => state.document.documentList);
  const [selectedIds, setSelectedIds] = useState({
    immobile: [],
    antragsteller: [],
    vorhaben: []
  });
  const [next, setNext] = useState(false);

  const handleCheckboxChange = (group, id) => {
    setSelectedIds((prev) => {
      const current = prev[group] || [];

      return {
        ...prev,
        [group]: current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
      };
    });
  };

  const groupName = (type) => {
    switch (type) {
      case 'immobile':
        return 'Immobilien / Bestandsobjekt';
      case 'antragsteller':
        return 'Antragsteller';
      case 'vorhaben':
        return 'Vorhaben';
      default:
        return 'Unknown';
        break;
    }
  };

  const grouped = (customerDocumentList || []).reduce((acc, item) => {
    acc[item.type] = acc[item.type] || [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const handleNext = () => {
    const allSelectedIds = Object.values(selectedIds).flat();

    if (allSelectedIds.length > 0) {
      setNext(true);
    }
  };

  const handleBack = () => {
    setNext(false);
  };

  return (
    <Stack direction={'column'} sx={{ height: '60vh' }}>
      <Header
        close={close}
        pool={activeOfferDetails?.pool?.label}
        caseId={activeOfferDetails?.pool?.caseId}
      />
      {next ? (
        <SelectedItemsGrouping
          grouped={grouped}
          selectedIds={selectedIds}
          groupName={groupName}
          back={handleBack}
          id={id}
          activeOffer={activeOffer}
        />
      ) : (
        <>
          <Box
            padding={'20px 24px'}
            sx={{ flex: '1 1 0%', height: 'calc(60vh - 180px)', overflow: 'auto' }}>
            {Object.entries(grouped).map(([groupKey, items], i) => {
              return (
                <Box key={`${groupKey}_${i}`} mb={4}>
                  <Typography as="p" className={styles.title}>
                    {groupName(groupKey)}
                  </Typography>
                  {items &&
                    Array.isArray(items) &&
                    items.length > 0 &&
                    items.map((item, i) => {
                      return (
                        <Box key={item?.id}>
                          {item &&
                            Array.isArray(item?.documentSlots) &&
                            item?.documentSlots
                              ?.filter(Boolean)
                              ?.sort((a, b) => a.sortOrder - b.sortOrder)
                              .map((slotItem, index) => {
                                console.log('SLOTITEM', slotItem);
                                return (
                                  <DocumentItem
                                    key={slotItem.id}
                                    id={slotItem.id}
                                    name={slotItem.name}
                                    status={slotItem.status}
                                    checked={selectedIds[groupKey]?.includes(slotItem.id)}
                                    onChange={() => handleCheckboxChange(groupKey, slotItem.id)}
                                  />
                                );
                              })}
                        </Box>
                      );
                    })}
                </Box>
              );
            })}
          </Box>
          <Footer handleNext={handleNext} selected={Object.values(selectedIds).flat().length} />
        </>
      )}
    </Stack>
  );
}

export default Ep2UploadModal;

const CloseIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#757575"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

function Header({ close, pool, caseId }) {
  return (
    <div className={styles.header}>
      <div className={styles.headerLeft}>
        <div className={styles.iconWrapper}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round">
            <polyline points="16 16 12 12 8 16" />
            <line x1="12" y1="12" x2="12" y2="21" />
            <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
          </svg>
        </div>

        <div>
          <Typography className={styles.title}>
            EP2 Upload (
            <Typography as="span" color={'primary'} fontSize={'inherit'}>
              {pool} - {caseId}
            </Typography>
            )
          </Typography>
          <Typography className={styles.subtitle}>
            Sortierte Dokumente in EP2 hochladen -{' '}
          </Typography>
        </div>
      </div>

      <button className={styles.closeButton} onClick={close}>
        <CloseIcon />
      </button>
    </div>
  );
}

function Footer({ handleNext, selected }) {
  return (
    <div className={styles.footer}>
      <span className={styles.selectedCount}>{selected} ausgewählt</span>

      <button className={styles.nextButton} onClick={handleNext}>
        Weiter <span>→</span>
      </button>
    </div>
  );
}

const DocumentIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#BDBDBD"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

function DocumentItem({ name, status, checked, onChange }) {
  return (
    <label className={`${styles.documentItem} ${checked ? styles.active : ''}`}>
      <input type="checkbox" checked={checked} onChange={onChange} className={styles.checkbox} />

      <DocumentIcon />

      <span className={styles.documentName}>{name}</span>

      {status === 'APPROVE' && <span className={styles.status}>✓ OK</span>}
    </label>
  );
}

const SelectedItemsGrouping = ({ grouped, selectedIds, groupName, back, id, activeOffer }) => {
  const [uploadStatus, setUploadStatus] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmited, setHasSubmited] = useState(false);
  const selectedDocuments = Object.entries(grouped).reduce((acc, [groupKey, items]) => {
    const ids = selectedIds[groupKey] || [];

    const documents = items
      .flatMap((item) => item.documentSlots || [])
      .filter((slot) => ids.includes(slot.id));

    if (documents.length) {
      acc[groupKey] = documents;
    }

    return acc;
  }, {});

  const sendData = async () => {
    if (isSubmitting) return;
    setHasSubmited(true);
    setIsSubmitting(true);
    try {
      const allSelectedIds = Object.values(selectedIds).flat();

      await Promise.all(
        allSelectedIds.map(async (selectedId) => {
          try {
            setUploadStatus((prev) => ({
              ...prev,
              [selectedId]: { status: 'loading' }
            }));

            let res = await uploadDocumentEP2Api(id, activeOffer, selectedId);

            if (res && res.success) {
              setUploadStatus((prev) => ({
                ...prev,
                [selectedId]: { status: 'success' }
              }));
            } else {
              setUploadStatus((prev) => ({
                ...prev,
                [selectedId]: {
                  status: 'failed',
                  error: error.message
                }
              }));
            }
          } catch (error) {
            setUploadStatus((prev) => ({
              ...prev,
              [selectedId]: {
                status: 'failed',
                error: error.message
              }
            }));
          }
        })
      );
    } catch (error) {
      console.log(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Box
        sx={{
          border: '1px solid #ddd',
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: '#fff',
          padding: '10px 14px',
          margin: '20px 24px',
          flex: '1 1 0%',
          height: 'calc(60vh - 180px)',
          overflow: 'auto'
        }}>
        {Object.entries(selectedDocuments).map(([group, docs]) => (
          <Box key={group}>
            <Box sx={{}}>
              <Typography as="p" className={styles.title}>
                {groupName(group)}
              </Typography>
            </Box>

            {docs.map((doc) => (
              <Box key={doc.id}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  className={styles.documentItem}
                  sx={{
                    px: 2,
                    py: 1.2
                  }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Divider />

                    <Typography variant="body2" className={styles.documentName}>
                      {doc.name}
                    </Typography>
                  </Stack>
                  <Box>
                    {uploadStatus[doc.id]?.status === 'loading' && (
                      <>
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#1976d2',
                            fontWeight: 600,
                            marginRight: '10px'
                          }}>
                          Hochladen
                        </Typography>
                        <CircularProgress size={15} />
                      </>
                    )}
                    {uploadStatus[doc.id]?.status === 'success' && (
                      <>
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#1976d2',
                            fontWeight: 600,
                            marginRight: '10px'
                          }}>
                          Hochgeladen
                        </Typography>
                        <CheckCircle color="success" fontSize="12px" />
                      </>
                    )}
                    {uploadStatus[doc.id]?.status === 'failed' && (
                      <>
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#f00',
                            fontWeight: 600,
                            marginRight: '10px'
                          }}>
                          Gescheitert
                        </Typography>
                        <Error color="error" fontSize="12px" />
                      </>
                    )}
                  </Box>
                </Stack>

                <Divider />
              </Box>
            ))}
          </Box>
        ))}
      </Box>
      <div className={styles.footer}>
        <Button variant="outlined" onClick={back}>
          ← <Translations text="COMMON.BACK" />
        </Button>

        <Button
          variant="contained"
          sx={{
            '&.Mui-disabled': {
              backgroundColor: '#d9d9d9',
              color: '#7a7a7a',
              cursor: 'not-allowed',
              opacity: 1, // Prevent MUI from reducing opacity
              boxShadow: 'none'
            }
          }}
          className={styles.nextButton}
          onClick={sendData}
          disabled={hasSubmited}>
          {isSubmitting ? (
            <>
              <CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />
            </>
          ) : (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          )}
          <Translations text="COMMON.SUBMIT" />
        </Button>
      </div>
    </>
  );
};
