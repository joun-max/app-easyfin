import React, { useEffect, useState } from 'react';

import styles from '@/styles/components/shareButton.module.css';
import shareModal from '@/styles/components/ShareRequestModel.module.css';
import { Box, CircularProgress, Modal, Popper, Typography, Stack } from '@mui/material';
import { sendEmail } from '@/services/api';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { getParticipantsApi } from '@/services/api/private';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  boxShadow: 24
};

export default function ShareButton({ title = 'Teilen', customerDocumentList }) {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [shareModal, setShareModal] = useState(false);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [loading, setLoading] = useState(false);
  const handleClick = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popper' : undefined;
  const applicants = customerDocumentList.filter((item) => item.type === 'antragsteller');
  const [sections, setSections] = useState([
    {
      title: 'Antragsteller',
      color: '#006B6E',
      badge: null,
      users: []
    }
  ]);

  const getParticipantsList = async () => {
    setLoading(true);
    try {
      let res = await getParticipantsApi(router?.query?.id);
      if (res && res.success) {
        setSelectedParticipants(res?.data);
        let sec = [];
        res?.data.map((item) => {
          let obj = {
            title: item.role.toLowerCase(),
            color: '#006B6E',
            badge: null,
            users: []
          };
          sec.push(obj);
        });
        setSections((prev) => console.log(prev));
      } else {
        toast.error('Die Beteiligten konnte nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Die Beteiligten konnte nicht abgerufen werden');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const applicants = customerDocumentList.filter((item) => item.type === 'antragsteller');

    const firstApp = applicants.find((item) => item.applicant === 'firstApplicant');

    const secondApp = applicants.find((item) => item.applicant === 'secondApplicant');

    setSections((prev) => {
      const updated = [...prev];

      updated[0] = {  
        ...updated[0],
        users: [
          {
            id: 1,
            name: firstApp?.name || '',
            role: 'Antragsteller',
            icon: '👤',
            checked: false,
            documents: `Erhält ${firstApp?.documentSlots?.length || 0} fehlende Dokument(e)`,
            applicant: 'firstApplicant'
          },
          secondApp?.name && {
            id: 2,
            name: secondApp?.name || '',
            role: 'Antragsteller',
            icon: '👤',
            checked: false,
            documents: `Erhält ${secondApp?.documentSlots?.length || 0} fehlende Dokument(e)`,
            applicant: 'secondApplicant'
          }
        ].filter(Boolean)
      };

      return updated;
    });
  }, [customerDocumentList]);

  useEffect(() => {
    getParticipantsList();
  }, []);

  return (
    <>
      <button
        className={open ? `${styles.shareButton} ${styles.active}` : `${styles.shareButton}`}
        onClick={handleClick}>
        {/* Share Icon */}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className={styles.shareIcon}>
          <circle cx="18" cy="5" r="3" />

          <circle cx="6" cy="12" r="3" />

          <circle cx="18" cy="19" r="3" />

          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />

          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>

        <span>{title}</span>

        {/* Arrow Icon */}
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" className={styles.arrowIcon}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <Popper id={id} open={open} anchorEl={anchorEl} placement="bottom-end">
        <Box className={styles.popper_share}>
          <Typography as="p" className={styles.title}>
            Versenden per
          </Typography>
          <button
            className={styles.menuButton}
            onClick={() => {
              setShareModal(true);
              handleClick();
            }}>
            {/* Icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={styles.icon}>
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />

              <polyline points="22,6 12,13 2,6" />
            </svg>

            <span className={styles.label}>{title}</span>
          </button>
        </Box>
      </Popper>
      <Modal open={shareModal} onClose={() => setShareModal(false)}>
        {/* {loading && (
          <Stack direction='"column' justifyContent="center" alignItems={'center'} height={'50vh'}>
            <CircularProgress size={'18'} />
          </Stack>
        )} */}
        <Box sx={style}>
          <RequestDocumentsModal sections={sections} close={setShareModal} />
        </Box>
      </Modal>
    </>
  );
}

function RecipientCard({ item, color, onToggle }) {
  return (
    <label
      className={`${shareModal.recipientCard} ${item.checked ? shareModal.recipientCardActive : ''}`}
      style={{
        '--accent-color': color
      }}>
      <input
        type="checkbox"
        checked={item.checked}
        onChange={() => onToggle(item.id)}
        className={shareModal.checkbox}
      />

      <div className={shareModal.avatar}>{item.icon}</div>

      <div className={shareModal.recipientContent}>
        <div className={shareModal.recipientHeader}>
          <span className={shareModal.recipientName}>{item.name}</span>

          {item.new && <span className={shareModal.newBadge}>Neu</span>}
        </div>

        <div className={shareModal.recipientMeta}>
          {item.role}
          {item.email ? ` · ${item.email}` : ''}
        </div>

        {/* <div className={`${shareModal.recipientDocs} ${item.new ? shareModal.highlightDocs : ''}`}>
          {item.documents}
        </div> */}
      </div>
    </label>
  );
}

function RequestDocumentsModal({ sections, close }) {
  const [groups, setGroups] = useState(sections);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toggleUser = (id) => {
    setGroups((prev) =>
      prev.map((group) => ({
        ...group,
        users: group.users.map((u) =>
          u.id === id
            ? {
                ...u,
                checked: !u.checked
              }
            : u
        )
      }))
    );
  };

  const selectedCount = groups.reduce(
    (acc, group) => acc + group.users.filter((u) => u.checked).length,
    0
  );

  const sendLinkToCustomer = async () => {
    try {
      setLoading(true);
      let checked = groups
        .flatMap((group) => group.users)
        .filter((user) => user.checked)
        .map((item) => {
          if (item.role === 'Antragsteller') {
            return {
              applicant: item?.applicant,
              role: item.role
            };
          }
          if (item.role === 'MAKLER') {
            return {
              role: item.role
            };
          }
        });

      let res = await sendEmail(router?.query?.id, checked);
      if (res && res?.data?.success && !res?.data?.error) {
        toast.success('Email sent');
      } else {
        toast.error(res?.data?.error?.message || error);
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
      close(false);
    }
  };

  return (
    <div className={shareModal.modal}>
      {/* Header */}
      <div className={shareModal.header}>
        <div className={shareModal.headerLeft}>
          <div className={shareModal.iconBox}>✉️</div>

          <div>
            <h3 className={shareModal.title}>Unterlagen anfordern</h3>

            <div className={shareModal.serviceBadge}>Mail-Service</div>
          </div>
        </div>

        <button className={shareModal.closeBtn} onClick={() => close(false)}>
          ✕
        </button>
      </div>

      {/* Body */}
      <div className={shareModal.body}>
        <p className={shareModal.description}>Wähle alle Empfänger der Dokumentenanforderung:</p>

        {groups.map((section) => (
          <div key={section.title} className={shareModal.section}>
            <div className={shareModal.sectionHeader}>
              <div className={shareModal.line} />

              <span
                className={shareModal.sectionTitle}
                style={{
                  color: section.color
                }}>
                {section.title}
              </span>

              {section.badge && (
                <span
                  className={shareModal.sectionBadge}
                  style={{
                    background: `${section.color}22`,
                    color: section.color
                  }}>
                  {section.badge}
                </span>
              )}

              <div className={shareModal.line} />
            </div>

            {section.users.map((user) => (
              <RecipientCard
                key={user.id}
                item={user}
                color={section.color}
                onToggle={toggleUser}
              />
            ))}
          </div>
        ))}

        {/* Footer */}
        <div className={shareModal.footer}>
          <span className={shareModal.selectedText}>{selectedCount} ausgewählt</span>

          <button className={shareModal.submitBtn} onClick={sendLinkToCustomer} disabled={loading}>
            E-Mail senden{' '}
            {loading && <CircularProgress size={15} sx={{ color: '#fff', marginLeft: '5px' }} />}
          </button>
        </div>
      </div>
    </div>
  );
}
