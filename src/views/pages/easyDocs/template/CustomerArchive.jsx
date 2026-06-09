import Translations from '@/layouts/components/Translations';
import { setActiveCustomerDocument } from '@/redux/slices/documentSlice';
import { uploadSlotDocumentApi } from '@/services/api';
import { getCustomerDocument } from '@/services/api/private/Customer';

import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Modal,
  Skeleton,
  Typography
} from '@mui/material';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const StatusBadge = ({ type, text }) => {
  return (
    <Typography as="span" className={`status-badge ${type}`}>
      {text}
    </Typography>
  );
};

const ActionButtons = ({ handleOpen }) => {
  return (
    <div className="doc-actions">
      <Button variant="outlined" size="small" className="primary-btn" onClick={handleOpen}>
        ← In EasyDocs holen
      </Button>

      {/* <button className="delete-btn">🗑</button> */}
    </div>
  );
};

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  boxShadow: 24
};

const DocumentCard = ({
  name,
  category,
  date,
  size,
  active,
  easyDocs,
  status,
  handleDocuSelection,
  handleOpen,
  item
}) => {
  return (
    <div
      className={`document-card ${active ? 'active' : ''}`}
      onClick={() => handleDocuSelection(item)}>
      <div className="document-header">
        <span className="file-icon">📄</span>

        <Typography as="span" className="document-name">
          {name}
        </Typography>

        {/* {easyDocs && <span className="easy-docs-tag">aus EasyDocs</span>} */}
      </div>

      <div className="document-meta">
        <Typography as="span">{category}</Typography>
        <Typography as="span">·</Typography>
        <Typography as="span">{date}</Typography>
        <Typography as="span">·</Typography>
        <Typography as="span">{size}</Typography>

        {status && (
          <div className="meta-status">
            <StatusBadge type={status.type} text={status.text} />
          </div>
        )}
      </div>

      {active && <ActionButtons handleOpen={handleOpen} />}
    </div>
  );
};

const ArchiveSection = ({
  index,
  title,
  count,
  expanded,
  documents = [],
  handleExpand,
  handleOpen,
  handleDocuSelection,
  activeDoc
}) => {
  return (
    <div className="archive-section">
      <button
        className={`section-header ${expanded ? 'expanded' : ''}`}
        onClick={() => handleExpand(index)}>
        <span className="arrow">
          {expanded ? (
            <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="-32 0 512 512">
              <path
                fill="currentColor"
                d="M201.4 374.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 306.7L86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"></path>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="-96 0 512 512">
              <path
                fill="currentColor"
                d="M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256L73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z"></path>
            </svg>
          )}
        </span>

        <Typography as="span" className="section-title">
          {title}
        </Typography>

        <Typography as="span" className="section-count">
          {count}
        </Typography>
      </button>

      {expanded && (
        <div className="section-content">
          {documents.map((doc, index) => {
            // console.log('DOC_LOOP', doc);

            return (
              <DocumentCard
                key={index}
                item={doc}
                {...doc}
                handleDocuSelection={handleDocuSelection}
                active={doc?.id === activeDoc?.id}
                handleOpen={handleOpen}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

const sections = [
  {
    title: 'Baufinanzierung',
    count: 3,
    expanded: true,
    documents: [
      {
        name: '0004434785400_FB_DZ_HYP_Buchgrundschuld.pdf',
        category: 'Sonstiges',
        date: '24.04.2026',
        size: '1.2 MB'
      },
      {
        name: 'Personalausweis_Mirani.pdf',
        category: 'Ausweis',
        date: '12.03.2025',
        size: '180 KB',
        active: true,
        easyDocs: true,
        status: {
          type: 'success',
          text: 'gültig bis 14.8.2031'
        }
      },
      {
        name: 'Schufa_Auskunft_2024.pdf',
        category: 'Selbstauskunft',
        date: '08.11.2024',
        size: '94 KB',
        easyDocs: true,
        status: {
          type: 'danger',
          text: 'veraltet (549 T. alt)'
        }
      }
    ]
  },
  {
    title: 'Bausparen',
    count: 2,
    expanded: true,
    documents: [
      {
        name: 'Bausparvertrag_LBS_2018.pdf',
        category: 'Bausparantrag',
        date: '15.06.2018',
        size: '320 KB'
      },
      {
        name: 'Jahreskontoauszug_2024.pdf',
        category: 'Bauspar_Jahreskontoauszug',
        date: '31.01.2025',
        size: '68 KB'
      }
    ]
  }
];

export default function CustomerArchive({ customerDocumentList }) {
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [secondApplicantDocuments, setSecondApplicantDocuments] = useState([]);
  const customerDetails = useSelector((state) => state.document.customerDetails);
  const [activeDoc, setActiveDoc] = useState(null);
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const handleOpen = (e) => {
    e.stopPropagation();
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  const handleDocuSelection = (doc) => {
    // console.log('doc', doc);
    // e.stopPropagation();
    dispatch(setActiveCustomerDocument(doc));
    setActiveDoc(doc);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';

    const kb = bytes / 1024;

    if (kb < 1024) {
      return `${Math.round(kb)} KB`;
    }

    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const groupDocuments = (data = []) => {
    return data.reduce((acc, item) => {
      const sectionTitle = item.documentCategory || 'Others';

      let section = acc.find((s) => s.title === sectionTitle);

      if (!section) {
        section = {
          title: sectionTitle,
          count: 0,
          expanded: true,
          documents: []
        };

        acc.push(section);
      }

      section.documents.push({
        id: item._id,
        name: item.mediaId?.name || '',
        category: item['@type'] || '',
        date: new Date(item.createdAt).toLocaleDateString('de-DE'),
        size: formatFileSize(item.mediaId?.fileSize),
        url: item.mediaId?.url || '',
        easyDocs: true,
        visibleToCustomer: item.visibleToCustomer,
        rawData: item
      });

      section.count = section.documents.length;

      return acc;
    }, []);
  };

  const getDocuments = async () => {
    try {
      let res = await getCustomerDocument(customerDetails?.firstApplicant?.profileId);
      if (res && res.success) {
        let groupedDocuments = groupDocuments(res.data || []);

        setDocuments(groupedDocuments);
        // setDocuments(res?.data);
      } else {
        toast.error('Failed to fetch documents');
      }
      if (customerDetails?.secondApplicant?.profileId) {
        let res = await getCustomerDocument(customerDetails?.secondApplicant?.profileId);
        if (res && res.success) {
          let groupedDocuments = groupDocuments(res.data || []);

          setSecondApplicantDocuments(groupedDocuments);
          // setDocuments(res?.data);
        } else {
          toast.error('Failed to fetch documents');
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  };

  const expandHandler = (i) => {
    setDocuments((prev) =>
      prev.map((item, index) =>
        index === i
          ? {
              ...item,
              expanded: !item.expanded
            }
          : item
      )
    );
  };
  const expandSecHandler = (i) => {
    setSecondApplicantDocuments((prev) =>
      prev.map((item, index) =>
        index === i
          ? {
              ...item,
              expanded: !item.expanded
            }
          : item
      )
    );
  };

  useEffect(() => {
    if (customerDetails?.firstApplicant?.profileId) {
      getDocuments();
    }
  }, []);

  return (
    <div className="customer-archive">
      <div className="archive-header">
        <Typography as="h2">Kundenarchiv — Vertragssparten</Typography>

        {/* <Typography as="p">8 Dokumente in 4 Sparten · Davids Kalandija</p> */}
      </div>

      <div className="archive-body">
        {loading && <SkeletonLoader />}
        {!loading && (
          <Box sx={{}}>
            <Typography as="p" variant="label2" textTransform={'capitalize'} mb={1}>
              {customerDetails?.firstApplicant?.firstName || ''}{' '}
              {customerDetails?.firstApplicant?.lastName || ''}
            </Typography>
            {Array.isArray(documents) && documents.length === 0 && (
              <Box className="section-header">
                <Typography as="p" variant="label5">
                  <Translations text="EASY_DOCS.NO_DOCUMENTS" />
                </Typography>
              </Box>
            )}
            {documents.map((section, index) => {
              return (
                <ArchiveSection
                  key={index}
                  title={section.title}
                  count={section?.count}
                  expanded={section.expanded}
                  documents={section?.documents}
                  handleExpand={expandHandler}
                  index={index}
                  customerDocumentList={customerDocumentList}
                  handleClose={handleClose}
                  handleOpen={handleOpen}
                  handleDocuSelection={handleDocuSelection}
                  activeDoc={activeDoc}
                />
              );
            })}
          </Box>
        )}

        {/* Second applicant document */}

        {!loading &&
          customerDetails?.secondApplicant?.profileId &&
          secondApplicantDocuments &&
          Array.isArray(secondApplicantDocuments) &&
          secondApplicantDocuments.length === 0 && (
            <Box sx={{ mt: 4 }}>
              <Typography as="p" variant="label2" textTransform={'capitalize'} mb={1}>
                {customerDetails?.secondApplicant?.firstName || ''}{' '}
                {customerDetails?.secondApplicant?.lastName || ''}
              </Typography>
              {Array.isArray(secondApplicantDocuments) && secondApplicantDocuments.length === 0 && (
                <Box className="section-header">
                  <Typography as="p" variant="label5">
                    <Translations text="EASY_DOCS.NO_DOCUMENTS" />
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        {!loading &&
          customerDetails?.secondApplicant?.profileId &&
          secondApplicantDocuments &&
          Array.isArray(secondApplicantDocuments) &&
          secondApplicantDocuments.length > 0 && (
            <Box sx={{ mt: 4 }}>
              <Typography as="p" variant="label2" textTransform={'capitalize'} mb={1}>
                {customerDetails?.secondApplicant?.firstName || ''}{' '}
                {customerDetails?.secondApplicant?.lastName || ''}
              </Typography>
              {secondApplicantDocuments.map((section, index) => {
                return (
                  <ArchiveSection
                    key={index}
                    title={section.title}
                    count={section?.count}
                    expanded={section.expanded}
                    documents={section?.documents}
                    handleExpand={expandSecHandler}
                    index={index}
                    customerDocumentList={customerDocumentList}
                    handleClose={handleClose}
                    handleOpen={handleOpen}
                    handleDocuSelection={handleDocuSelection}
                    activeDoc={activeDoc}
                  />
                );
              })}
            </Box>
          )}
      </div>
      <Modal open={open} onClose={handleClose}>
        <Box sx={style} className="archive-modal">
          <ArchiveToEasyDocsModal
            activeDoc={activeDoc}
            onClose={handleClose}
            customerDocumentList={customerDocumentList}
          />
        </Box>
      </Modal>
    </div>
  );
}

const SkeletonLoader = () => {
  return (
    <>
      <div className="archive-section">
        <Skeleton width={'100%'} height={'50px'} animation="wave" />

        <Skeleton width={'95%'} height={'70px'} animation="wave" sx={{ marginLeft: 'auto' }} />
        <Skeleton width={'95%'} height={'70px'} animation="wave" sx={{ marginLeft: 'auto' }} />
      </div>
      <div className="archive-section">
        <Skeleton width={'100%'} height={'50px'} animation="wave" />

        <Skeleton width={'95%'} height={'70px'} animation="wave" sx={{ marginLeft: 'auto' }} />
        <Skeleton width={'95%'} height={'70px'} animation="wave" sx={{ marginLeft: 'auto' }} />
        <Skeleton width={'95%'} height={'70px'} animation="wave" sx={{ marginLeft: 'auto' }} />
      </div>
    </>
  );
};

const InfoAlert = () => {
  return (
    <div className="archive-modal__alert">
      <div className="archive-modal__alert-icon">⏱</div>

      <div>
        <Typography className="archive-modal__alert-title">
          Ablauf-/Aktualitätsdaten erkannt
        </Typography>

        <Typography className="archive-modal__alert-text">
          Diese Datei wird ins Archiv kopiert. Sobald sie veraltet ist, kann der Broker sie über den
          Mülleimer aus der Unterlagenliste entfernen.
        </Typography>
      </div>
    </div>
  );
};

const ArchiveToEasyDocsModal = ({ onClose, customerDocumentList, activeDoc }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const formik = useFormik({
    initialValues: {
      category: '',
      docCategory: '',
      slot: '',
      date: '',
      tag: ''
    },
    validate: (values) => {
      const errors = {};

      if (!values.category) {
        errors.category = t('ERRORS.FEILD_REQUIRED');
      }
      if (!values.docCategory) {
        errors.docCategory = t('ERRORS.FEILD_REQUIRED');
      }
      if (!values.slot) {
        errors.slot = t('ERRORS.FEILD_REQUIRED');
      }

      return errors;
    },
    onSubmit: async (values) => {
      moveDocToEasyDocs(values);
    }
  });

  const moveDocToEasyDocs = async () => {
    try {
      setLoading(true);
      let res = await uploadSlotDocumentApi(id, formik.values?.slot, {
        name: activeDoc?.rawData?.mediaId?.name,
        path: activeDoc?.rawData?.mediaId?.path,
        fileSize: activeDoc?.rawData?.mediaId?.fileSize,
        fileType: activeDoc?.rawData?.mediaId?.fileType,
        customerMedia: activeDoc?.rawData?.mediaId?._id
      });

      if (res && res?.data?.success) {
        toast.success('Dokument in Easydocs verschoben');
        onClose();
      } else {
        toast.error('Das Verschieben des Dokuments in Easydocs ist fehlgeschlagen');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {/* Header */}
      <div className="archive-modal__header">
        <div className="archive-modal__header-left">
          {/* <div className="archive-modal__logo" /> */}

          <div>
            <Typography as="h3">Aus Archiv ins EasyDocs</Typography>

            <Typography variant="label4" as="p">
              EasyDocs-Vorgang · {activeDoc?.rawData?.mediaId?.name}
            </Typography>
          </div>
        </div>

        <button className="archive-modal__close" onClick={onClose}>
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="archive-modal__body">
        <InfoAlert />

        {/* Target */}
        <div className="archive-modal__section">
          <Typography as="p" className="archive-modal__section-title">
            Ziel im EasyDocs-Vorgang
          </Typography>

          <div className="archive-modal__grid">
            <FormControl>
              <select
                className="archive-modal__select"
                name="category"
                value={formik.values.category}
                onChange={formik.handleChange}>
                <option value="">
                  <Typography as="p" variant="label4" sx={{ textTransform: 'capitalize' }}>
                    <Translations text="COMMON.SELECT" />
                  </Typography>
                </option>
                {['antragsteller', 'immobile', 'vorhaben'].map((cat) => {
                  return (
                    <option value={cat} key={cat}>
                      <Typography as="p" variant="label4" sx={{ textTransform: 'capitalize' }}>
                        {cat}
                      </Typography>
                    </option>
                  );
                })}
              </select>
              {formik.touched.category && Boolean(formik.errors?.category) && (
                <FormHelperText error>{formik.errors.category}</FormHelperText>
              )}
            </FormControl>

            {formik.values.category && (
              <FormControl>
                <select
                  className="archive-modal__select"
                  name="docCategory"
                  value={formik.values.docCategory}
                  onChange={formik.handleChange}>
                  <option value="">
                    <Typography as="p" variant="label4" sx={{ textTransform: 'capitalize' }}>
                      <Translations text="COMMON.SELECT" />
                    </Typography>
                  </option>
                  {customerDocumentList
                    .filter((item) => item?.type === formik.values.category)
                    .map((cat) => {
                      return (
                        <option value={cat?.id} key={cat?.id}>
                          <Typography as="p" variant="label4" sx={{ textTransform: 'capitalize' }}>
                            {cat?.name}
                          </Typography>
                        </option>
                      );
                    })}
                </select>
                {formik.touched.docCategory && Boolean(formik.errors?.docCategory) && (
                  <FormHelperText error>{formik.errors.docCategory}</FormHelperText>
                )}
              </FormControl>
            )}
            {formik.values.docCategory && (
              <FormControl>
                <select
                  className="archive-modal__select"
                  name="slot"
                  value={formik.values.slot}
                  onChange={formik.handleChange}>
                  <option value="">
                    <Typography as="p" variant="label4" sx={{ textTransform: 'capitalize' }}>
                      <Translations text="COMMON.SELECT" />
                    </Typography>
                  </option>
                  {customerDocumentList
                    .find((item) => item?.id === formik.values.docCategory)
                    ?.documentSlots.map((cat) => {
                      return (
                        <option value={cat?.id} key={cat?.id}>
                          <Typography as="p" variant="label4" sx={{ textTransform: 'capitalize' }}>
                            {cat?.name}
                          </Typography>
                        </option>
                      );
                    })}
                </select>
                {formik.touched.slot && Boolean(formik.errors?.slot) && (
                  <FormHelperText error>{formik.errors.slot}</FormHelperText>
                )}
              </FormControl>
            )}
          </div>
        </div>

        {/* Expiry */}
        {/* <div className="archive-modal__card">
          <Typography as="p" className="archive-modal__section-title with-icon">
            ⏱ Ablauf & Aktualität (optional)
          </Typography>

          <div className="archive-modal__grid">
            <InputField
              label="Gültig bis (Datum)"
              type="date"
              defaultValue="2031-08-14"
              helperText="z.B. Ausweis, Vertrag, Police"
            />

            <InputField
              label="Aktualität max. (Tage)"
              type="number"
              placeholder="z.B. 90"
              helperText="Schufa 90, Grundbuch 30"
            />
          </div>
        </div> */}
      </div>

      {/* Footer */}
      <div className="archive-modal__footer">
        <button className="archive-modal__btn archive-modal__btn--secondary" onClick={onClose}>
          <Typography variant="label4">Abbrechen</Typography>
        </button>

        <button
          className="archive-modal__btn archive-modal__btn--primary"
          type="submit"
          disabled={loading}>
          <Typography variant="label4" color={'#fff'}>
            {loading ? (
              <CircularProgress size={15} sx={{ color: '#fff', marginRight: '8px' }} />
            ) : (
              <> → </>
            )}
            Ins EasyDocs kopieren
          </Typography>
        </button>
      </div>
    </form>
  );
};
