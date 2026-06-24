import { Box, Collapse, Modal, Stack, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import UploadedFile from '@/views/components/atom/UploadedFile';
import { useParams } from 'next/navigation';
import { toast } from 'react-toastify';
import { getDocumentWithoutSlot, getEmailHistoryApi, getUncategoryDocument } from '@/services/api';
import { useDispatch, useSelector } from 'react-redux';
import {
  setFetchLoading,
  setPageDocuments,
  setUploadedDocument
} from '@/redux/slices/documentSlice';
import { usePrevious } from '@/hooks/usePrevious';
import { useClickOutside } from '@mantine/hooks';
import UncatUploadedFiles from '../molecules/UncatUploadedFiles';
import { useRouter } from 'next/router';
import moment from '@/utils/momentWithLocale';

import styles from '@/styles/components/EmailHistory.module.css';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import ModalHeader from '@/views/components/molecules/ModalHeader';

const EmailHistory = () => {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDoc, setActiveDoc] = useState(null);
  const [open, setOpen] = useState(false);
  const historyFetch = useSelector((state) => state.document.loading.historyFetch);

  const getNotifications = async () => {
    try {
      setLoading(true);

      const res = await getEmailHistoryApi(router?.query?.id);

      if (res?.data?.success && !res?.data?.error) {
        setDocuments(res?.data?.data);
      } else {
        toast.error(res?.data?.error?.message);
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getNotifications();
  }, [historyFetch]);

  return (
    <>
      <Stack
        direction={'row'}
        sx={{ cursor: 'pointer' }}
        onClick={() => setOpen((prev) => !prev)}
        alignItems={'center'}
        pr={3}>
        <Box>
          <Stack direction={'row'} gap={2} alignItems={'center'}>
            <Box>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={10}
                height={10}
                viewBox="0 0 24 24"
                style={open ? { transform: 'rotate(270deg)' } : { transform: 'rotate(90deg)' }}>
                <path
                  fill="rgb(189, 189, 189)"
                  d="M4.8 21.57L7.222 24L19.2 12L7.222 0L4.8 2.43L14.347 12z"></path>
              </svg>
            </Box>
            <Box>
              <Typography className="uncta_title">Versandarchiv</Typography>
            </Box>
          </Stack>
        </Box>
        <Box ml="auto">
          {Array.isArray(documents) && documents.length === 0 ? (
            <Typography className="uncta_title" sx={{ textTransform: 'lowercase !important' }}>
              Leer
            </Typography>
          ) : (
            <Typography className="uncta_title" sx={{ textTransform: 'lowercase !important' }}>
              {Array.isArray(documents) && documents.length}
            </Typography>
          )}
        </Box>
      </Stack>
      <Collapse in={open}>
        <Stack gap={'2'} px={2}>
          {Array.isArray(documents) && documents.length === 0 && (
            <Typography
              as="p"
              sx={{ color: 'rgb(189, 189, 189)', padding: '8px 4px', fontSize: '12px' }}>
              Noch keine Nachforderungen versendet.
            </Typography>
          )}

          {Array.isArray(documents) &&
            documents.map((doc) => {
              return <EmailLogCard doc={doc} />;
            })}
        </Stack>
      </Collapse>
    </>
  );
};

export default EmailHistory;

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '50vw',
  bgcolor: 'background.paper',
  p: 4
};

function EmailLogCard({ doc }) {
  const [expanded, setExpanded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activetemplate, setActiveTemplate] = useState(null);

  const handeTemplateOpen = (data) => {
    if (data) {
      setModalOpen(true);
      setActiveTemplate(data);
    }
  };
  const handleModalClose = () => {
    setActiveTemplate(null);
    setModalOpen(false);
  };
  const totalDocuments = doc?.data?.participants.reduce(
    (total, participant) => total + participant.documents.length,
    0
  );
  const initials = doc?.data?.participants.map((participant) =>
    participant.name.trim().charAt(0).toUpperCase()
  );
  const allDocuments = doc?.data?.participants.flatMap((participant) => participant.documents);
  const visibleDocuments = allDocuments.slice(0, 5);
  const remainingCount = allDocuments.length - 5;
  return (
    <div className={styles.email_log_card}>
      <button
        className={styles.email_log_header}
        onClick={() => {
          setExpanded((prev) => !prev);
        }}>
        <Typography className={styles.email_badge}>E-Mail</Typography>

        <div className={styles.email_tags}>
          {initials.map((item) => (
            <Typography key={item} className={styles.tag}>
              {item}
            </Typography>
          ))}
        </div>

        <div className={styles.email_meta}>
          <Typography as="span">{totalDocuments} Dok.</Typography>
          <Typography as="span">•</Typography>
          <Typography as="span">{moment(doc.createdAt).format('DD.MM.YY HH:mm')}</Typography>
        </div>
      </button>

      {expanded && (
        <div className={styles.email_log_content}>
          <div>
            <Typography className={styles.section_title}>Empfänger</Typography>
          </div>

          {doc?.data?.participants.map((recipient) => (
            <div className={styles.recipient_row} key={recipient.name}>
              <div>
                <Typography className={styles.avatar}>
                  {recipient.name.trim().charAt(0).toUpperCase()}
                </Typography>
              </div>

              <Typography as="span" className={styles.recipient_name}>
                {recipient.name}
              </Typography>

              <Typography as="span" className={styles.recipient_role}>
                {companyUserEnum[recipient.role]}
              </Typography>

              <Typography
                as="span"
                className={styles.email_channel}
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  handeTemplateOpen(recipient?.template);
                }}>
                E-Mail
              </Typography>
            </div>
          ))}

          <div className={styles.documents_section}>
            <div>
              <Typography className={styles.section_title}>
                Angeforderte Unterlagen ({totalDocuments})
              </Typography>
            </div>

            {visibleDocuments.map((d) => (
              <div key={d}>
                <Typography as="span" className={styles.document_row}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 512 512"
                    style={{ marginRight: '5px' }}>
                    <path d="M0 0h512v512H0z" fill="none" />
                    <path
                      fill="none"
                      stroke="currentColor"
                      stroke-linejoin="round"
                      stroke-width="32"
                      d="M416 221.25V416a48 48 0 0 1-48 48H144a48 48 0 0 1-48-48V96a48 48 0 0 1 48-48h98.75a32 32 0 0 1 22.62 9.37l141.26 141.26a32 32 0 0 1 9.37 22.62Z"
                    />
                    <path
                      fill="none"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="32"
                      d="M256 56v120a32 32 0 0 0 32 32h120"
                    />
                  </svg>

                  {d?.name}
                </Typography>
              </div>
            ))}
            {remainingCount > 0 && (
              <div>
                <Typography as="p" className={styles.document_row} sx={{ fontSize: '11px' }}>
                  +{remainingCount} weitere…
                </Typography>
              </div>
            )}
          </div>
        </div>
      )}
      <Modal open={modalOpen} onClose={handleModalClose}>
        <Box sx={style}>
          <ModalHeader title={'Vorschau'} close={handleModalClose} />
          <div
            style={{ maxHeight: '75vh', overflow: 'auto' }}
            dangerouslySetInnerHTML={{
              __html: activetemplate
            }}
          />
        </Box>
      </Modal>
    </div>
  );
}
