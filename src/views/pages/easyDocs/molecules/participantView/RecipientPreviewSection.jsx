import styles from '@/styles/components/RecipientPreviewSection.module.css';
import Cstyles from '@/styles/components/CheckListSection.module.css';
import { categories } from '@/data/catalog';

import { act, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Button,
  Typography,
  Stack
} from '@mui/material';
import configs from '@/configs/config';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import Logo from '@/images/logo.svg';
import Image from 'next/image';
import { getDocumentsByRoleAndStatus, navigatorCheck } from '@/utils/hepler';
import { useSelector } from 'react-redux';
import Link from 'next/link';

export default function RecipientPreviewSection({
  recipients = [],
  onCopyLink,
  loanAppId,
  activeOffer
}) {
  const [expanded, setExpanded] = useState(recipients?.[0]?._id || false);
  const [copied, setCopied] = useState(false);
  const onenLink = (link) => {
    if (link) {
      navigatorCheck(link);
    }
  };

  const handleCopy = async (portalUrl) => {
    try {
      await navigator.clipboard.writeText(portalUrl);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 4000);
    } catch (error) {
      console.error('Failed to copy link', error);
    }
  };

  const handleChange = (panel) => (_, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  useEffect(() => {
    if (recipients?.length) {
      setExpanded(recipients[0]._id);
    }
  }, [recipients]);
  return (
    <Box className={styles.container}>
      <Typography className={styles.label}>Vorschau für Empfänger</Typography>

      {recipients.map((recipient) => (
        <Accordion
          key={recipient._id}
          expanded={expanded === recipient._id}
          onChange={handleChange(recipient._id)}
          className={styles.accordion}>
          <AccordionSummary
            expandIcon={
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 20 20">
                <path d="M0 0h20v20H0z" fill="none" />
                <path
                  fill="currentColor"
                  d="m16.707 8.017l-6 5.983H9.293l-6-5.983l1.414-1.414L10 11.896l5.293-5.293z"
                />
              </svg>
            }
            className={styles.summary}>
            <Typography className={styles.name}>
              {recipient.name}

              <span className={styles.role}>{companyUserEnum[recipient.role]}</span>
            </Typography>
          </AccordionSummary>

          <AccordionDetails>
            <Stack
              direction={'row'}
              alignItems={'center'}
              className={styles.linkContainer}
              gap={3}
              flexWrap={'wrap'}>
              <Box>
                <Link
                  href={`${configs.publicURL}/portal/${recipient?.uniqueId || loanAppId}${activeOffer ? `?offerId=${activeOffer}` : ``}`}
                  target="_blank">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 24 24"
                    style={{ marginRight: '8px' }}>
                    <path d="M0 0h24v24H0z" fill="none" />
                    <path
                      fill="#1A83CB"
                      fill-rule="evenodd"
                      d="M16.5 2.25a3.25 3.25 0 0 0-3.2 3.824L8.57 9.386l-.068.053a3.25 3.25 0 1 0 0 5.121l.068.054l4.73 3.312q-.05.28-.05.574a3.25 3.25 0 1 0 .667-1.973L9.438 13.39c.2-.422.312-.893.312-1.391s-.112-.97-.312-1.391l4.48-3.136A3.25 3.25 0 1 0 16.5 2.25M14.75 5.5a1.75 1.75 0 1 1 3.5 0a1.75 1.75 0 0 1-3.5 0M6.5 10.25a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 0 0 0-3.5m10 6.5a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 0 0 0-3.5"
                      clip-rule="evenodd"
                    />
                  </svg>

                  <Typography
                    component="code"
                    className={styles.link}
                    color={'primary'}
                    sx={{ whiteSpace: 'pre-line' }}>
                    {`${configs.publicURL}/portal/${recipient?.uniqueId || loanAppId}${activeOffer ? `?offerId=${activeOffer}` : ``}`}
                  </Typography>
                </Link>
              </Box>
              <Box ml={'auto'}>
                <Button
                  onClick={() =>
                    onenLink?.(
                      `${configs.publicURL}/portal/${recipient?.uniqueId || loanAppId}${activeOffer ? `?offerId=${activeOffer}` : ``}`
                    )
                  }
                  className={styles.copyButton}>
                  Open Link
                </Button>
              </Box>
              <Box>
                <Button
                  onClick={() =>
                    handleCopy?.(
                      `${configs.publicURL}/portal/${recipient?.uniqueId || loanAppId}${activeOffer ? `?offerId=${activeOffer}` : ``}`
                    )
                  }
                  className={styles.copyButton}>
                  {copied ? 'Kopiert' : 'Link kopieren'}
                </Button>
              </Box>
            </Stack>
            <Box>
              <PortalPreview recipient={recipient} />
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}

function ChecklistFilterTabs({ active = 'OPEN', tabChange, count }) {
  return (
    <Box className={Cstyles.tabsFilter} mt={2}>
      <Button
        className={` ${active === 'OPEN' ? Cstyles.filterTabActive : Cstyles.filterTab}`}
        onClick={() => tabChange('OPEN')}>
        OFFEN ({count?.open})
      </Button>

      <Button
        className={` ${active === 'APPROVED' ? Cstyles.filterTabActive : Cstyles.filterTab}`}
        onClick={() => tabChange('APPROVED')}>
        ERLEDIGT ({count?.approved})
      </Button>

      <Button
        className={` ${active === 'ALL' ? Cstyles.filterTabActive : Cstyles.filterTab}`}
        onClick={() => tabChange('ALL')}>
        ALLE ({count?.all})
      </Button>
    </Box>
  );
}

function ChecklistGroupAccordion({ title, documents }) {
  return (
    <Accordion defaultExpanded className={Cstyles.accordion} sx={{ marginBottom: '0 !important' }}>
      <AccordionSummary
        expandIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 20 20">
            <path d="M0 0h20v20H0z" fill="none" />
            <path
              fill="currentColor"
              d="m16.707 8.017l-6 5.983H9.293l-6-5.983l1.414-1.414L10 11.896l5.293-5.293z"
            />
          </svg>
        }>
        <Typography className={Cstyles.title}>{title}</Typography>
      </AccordionSummary>

      <AccordionDetails sx={{ paddingBottom: 0 }}>
        {documents.map((document, index) => (
          <ChecklistDocumentItem key={index} {...document} />
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

function ChecklistDocumentItem({ name }) {
  return (
    <Box className={Cstyles.item}>
      <Box className={Cstyles.checkbox} />

      <Box className={Cstyles.content}>
        <Typography className={Cstyles.name}>{name}</Typography>

        <Typography className={Cstyles.uploadHint}>
          Ziehen Sie Ihre Dateien in das Fenster, um diese hochzuladen.
        </Typography>
      </Box>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14px"
        height="14px"
        viewBox="0 0 24 24"
        className={Cstyles.icon}>
        <path d="M0 0h24v24H0z" fill="none" />
        <path
          fill="currentColor"
          d="M14 11a3 3 0 0 1-3-3V4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-8zm-2-3a2 2 0 0 0 2 2h3.59L12 4.41zM7 3h5l7 7v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"
        />
      </svg>
    </Box>
  );
}

function PortalHeader({ advisorName, advisorEmail }) {
  return (
    <Box className={Cstyles.header}>
      <Box className={Cstyles.brandSection}>
        <Box className={Cstyles.logo}>
          <Image src={Logo} width={140} height={60} alt="logo" />
        </Box>
      </Box>

      <Box className={Cstyles.advisorSection}>
        <Typography className={Cstyles.advisorName}>{advisorName}</Typography>

        <Typography className={Cstyles.advisorEmail}>{advisorEmail}</Typography>
      </Box>
    </Box>
  );
}

function PortalTabs({ activeTab = 'CHECKLIST', onChange }) {
  return (
    <Box className={Cstyles.tabs}>
      {/* <Box className={`${Cstyles.tab} ${activeTab === 'UPLOAD' ? Cstyles.active : ''}`}>
        <Box className={Cstyles.iconCircle}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            className={Cstyles.icon}>
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              d="M11 16V7.85l-2.6 2.6L7 9l5-5l5 5l-1.4 1.45l-2.6-2.6V16zm-5 4q-.825 0-1.412-.587T4 18v-3h2v3h12v-3h2v3q0 .825-.587 1.413T18 20z"
            />
          </svg>
        </Box>

        <Typography className={Cstyles.tabText} color={'#9f9f9f'}>
          Ihr Allgemeiner Upload
        </Typography>
      </Box> */}

      <Box
        className={`${Cstyles.tab} ${activeTab === 'CHECKLIST' ? Cstyles.active : ''}`}
        onClick={() => onChange?.('CHECKLIST')}>
        <Box className={`${Cstyles.iconCircle} ${Cstyles.activeCircle}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              fill-rule="evenodd"
              d="M18.03 7.97a.75.75 0 0 1 0 1.06l-7 7a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 1 1 1.06-1.06l3.47 3.47l6.47-6.47a.75.75 0 0 1 1.06 0"
              clip-rule="evenodd"
            />
          </svg>
        </Box>

        <Typography className={Cstyles.tabText} color={'primary'}>
          Ihre persönliche Checkliste
        </Typography>
      </Box>
    </Box>
  );
}

function PortalPreview({ recipient }) {
  const [activeTab, setActiveTab] = useState('CHECKLIST');
  const customerDocumentList = useSelector((state) => state.document.documentList);
  const customerDetails = useSelector((state) => state.document.customerDetails);
  const [checklistGroups, setChecklistGroup] = useState([]);
  const [activeFilter, setActiveFilter] = useState('OPEN');
  const [count, setCount] = useState({
    open: 0,
    approved: 0,
    all: 0
  });

  const buildChecklistGroups = (DocumentList = [], kategories = [], role, filter = 'OPEN') => {
    const filteredDocuments = getDocumentsByRoleAndStatus(DocumentList, kategories, role, filter);

    return filteredDocuments.map((group) => ({
      title: group.name || group.title || group.categoryName,

      documents: group.documentSlots.map((slot) => ({
        _id: slot._id,
        name: slot.name || slot.documentName || slot.label,

        status: slot.status,

        checked: slot.status === 'APPROVED',

        document: slot
      }))
    }));
  };

  const tabChange = (t) => {
    setActiveFilter(t);
    let checlist = buildChecklistGroups(customerDocumentList, categories, recipient?.role, t);

    setChecklistGroup(checlist);
  };

  useEffect(() => {
    let checlist = buildChecklistGroups(customerDocumentList, categories, recipient?.role, 'OPEN');
    let checlistApproved = buildChecklistGroups(
      customerDocumentList,
      categories,
      recipient?.role,
      'APPROVED'
    );

    let open = checlist.reduce((acc, group) => acc + group.documents.length, 0);
    let approved = checlistApproved.reduce((acc, group) => acc + group.documents.length, 0);
    let all = open + approved;
    setCount({
      open: open,
      approved: approved,
      all: all
    });

    setChecklistGroup(checlist);
  }, []);

  const handleCopyLink = async (link) => {
    await navigator.clipboard.writeText(link);
  };

  return (
    <Box className={Cstyles.container}>
      <PortalHeader
        advisorName={`${customerDetails?.advisor?.firstName || ''}  ${customerDetails?.advisor?.lastName || ''}`}
        advisorEmail={customerDetails?.advisor?.email || ''}
      />
      <Box mb={2}>
        <Typography
          as="h6"
          sx={{ fontSize: '14px', color: '#212121', marginBottom: '10px', fontWeight: 700 }}>
          Hier Ihre Dokumente sicher hochladen:
        </Typography>
        <Typography as="p" sx={{ fontSize: '11px', color: '#616161' }}>
          {' '}
          Um Ihre Unterlagen zu übertragen haben Sie zwei Möglichkeiten:
        </Typography>
        <Typography as="p" sx={{ fontSize: '11px', color: '#616161' }}>
          1. In das Upload-Fenster unter "Allgemeiner Upload" hochladen.
        </Typography>{' '}
        <Typography as="p" sx={{ fontSize: '11px', color: '#616161' }}>
          2. Direkt in die unter "Ihre persönliche Checkliste" angeforderten Unterlagen hochladen.
        </Typography>
      </Box>
      <PortalTabs activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'CHECKLIST' && (
        <>
          <ChecklistFilterTabs
            active={activeFilter}
            onChange={setActiveFilter}
            tabChange={tabChange}
            count={count}
          />

          <Box className={Cstyles.content}>
            {checklistGroups.map((group) => (
              <ChecklistGroupAccordion
                key={group.title}
                title={group.title}
                documents={group.documents}
              />
            ))}
          </Box>
        </>
      )}

      {activeTab === 'UPLOAD' && <Box className={Cstyles.uploadContainer}>Upload Area</Box>}
    </Box>
  );
}
