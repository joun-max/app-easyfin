import styles from '@/styles/components/RequestDocumentsReview.module.css';

import ParticipantTabs from './ParticipantTabs';
import ParticipantSummaryCard from './ParticipantSummaryCard';
import MessageEditor from './MessageEditor';
// import DocumentSelectionPanel from './DocumentSelectionPanel';
import ActionFooter from './ActionFooter';
import DocumentListItem from './DocumentListItem';
import { useEffect, useState } from 'react';
import DocumentSelectionPanel from './DocumentSelectionPanel';

export default function RequestDocumentsReview({ sections, customerDocumentList }) {
  let [tabs, setTabs] = useState([]);
  let [activeTab, setActiveTab] = useState();
  let [documents, setDocuments] = useState([]);

  useEffect(() => {
    if (sections) {
      const formattedTabs = sections.map((section) => section.users);
      const checkedUsers = formattedTabs.flat().filter((user) => user.checked);
      const flatDoument = customerDocumentList.map((item) => item?.documentSlots);

      setDocuments(flatDoument.flat());
      setActiveTab(checkedUsers[0]);
      setTabs(checkedUsers);
    }
  }, [sections]);

  const onTabChange = (item) => {
    setActiveTab(item);
  };

  return (
    <div className={styles.container}>
      <ParticipantTabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />

      <ParticipantSummaryCard participant={activeTab} />

      <MessageEditor />

      <DocumentSelectionPanel documents={documents} />

      <ActionFooter />
    </div>
  );
}
