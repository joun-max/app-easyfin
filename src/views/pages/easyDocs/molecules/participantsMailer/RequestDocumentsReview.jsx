import styles from '@/styles/components/RequestDocumentsReview.module.css';
import { categories } from '@/data/catalog';
import ParticipantTabs from './ParticipantTabs';
import ParticipantSummaryCard from './ParticipantSummaryCard';
import MessageEditor from './MessageEditor';
// import DocumentSelectionPanel from './DocumentSelectionPanel';
import ActionFooter from './ActionFooter';
import DocumentListItem from './DocumentListItem';
import { useEffect, useState } from 'react';
import DocumentSelectionPanel from './DocumentSelectionPanel';
import { getSingleMailTemplateViaTypeApi } from '@/services/api/private/settings';
import { toast } from 'react-toastify';
import { sendEmailViaTemplate } from '@/services/api';
import { useRouter } from 'next/router';

export default function RequestDocumentsReview({ sections, customerDocumentList, back }) {
  let [tabs, setTabs] = useState([]);
  let [activeTab, setActiveTab] = useState();
  let [documents, setDocuments] = useState([]);
  const [templates, setTemplates] = useState({});
  const [template, setTemplate] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { id } = router?.query;
  useEffect(() => {
    if (sections) {
      const formattedTabs = sections.map((section) => section.users);
      const checkedUsers = formattedTabs.flat().filter((user) => user.checked);

      documentListCheckNoNChecked(checkedUsers[0]?.role);
      setActiveTab(checkedUsers[0]);
      setTabs(checkedUsers);
    }
  }, [sections]);

  const documentListCheckNoNChecked = (role, type = false) => {
    const formattedTabs = sections.map((section) => section.users);
    const checkedUsers = formattedTabs.flat().filter((user) => user.checked);
    const flatDoument = customerDocumentList.map((item) => item?.documentSlots);

    const katlogs = categories;
    switch (role) {
      case 'NOTER':
        if (type) {
          return flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('NOTER')) {
              return { name: item?.name };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('NOTER')) {
              return { name: item?.name, checked: true };
            } else {
              return { name: item?.name, checked: false };
            }
          })
        );
        break;
      case 'LAWYER':
        if (type) {
          return flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('LAWYER')) {
              return { name: item?.name };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('LAWYER')) {
              return { name: item?.name, checked: true };
            } else {
              return { name: item?.name, checked: false };
            }
          })
        );
        break;
      case 'ARCHITECT':
        if (type) {
          return flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('ARCHITECT')) {
              return { name: item?.name };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('ARCHITECT')) {
              return { name: item?.name, checked: true };
            } else {
              return { name: item?.name, checked: false };
            }
          })
        );
        break;
      case 'TAX_EDITOR':
        if (type) {
          return flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('TAX_EDITOR')) {
              return { name: item?.name };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('TAX_EDITOR')) {
              return { name: item?.name, checked: true };
            } else {
              return { name: item?.name, checked: false };
            }
          })
        );
        break;
      case 'MAKLER':
        if (type) {
          return flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('MAKLER')) {
              return { name: item?.name };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('MAKLER')) {
              return { name: item?.name, checked: true };
            } else {
              return { name: item?.name, checked: false };
            }
          })
        );
        break;

      default:
        if (type) {
          return flatDoument.flat().map((item) => {
            return { name: item?.name };
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            return { name: item?.name, checked: true };
          })
        );
        break;
    }
  };

  const getMailTemplate = async (role) => {
    // Already fetched
    if (templates[role]) {
      setTemplate(templates[role]);
      return;
    }

    setLoading(true);

    try {
      const res = await getSingleMailTemplateViaTypeApi({ type: role });

      if (res?.success) {
        const fetchedTemplate = res?.data?.template || '';

        setTemplates((prev) => ({
          ...prev,
          [role]: fetchedTemplate
        }));

        setTemplate(fetchedTemplate);
      } else {
        toast.error('Failed to get Email template');
      }
    } catch (error) {
      toast.error(error?.message || 'Failed to get Email template');
    } finally {
      setLoading(false);
    }
  };

  const onTabChange = (item) => {
    documentListCheckNoNChecked(item?.role);
    setActiveTab(item);
  };

  useEffect(() => {
    if (activeTab?.role) {
      getMailTemplate(activeTab.role);
    }
  }, [activeTab]);

  const sendNotifications = async () => {
    try {
      let sendData = [];

      tabs.map((tab) => {
        debugger;
        let template = templates[tab?.role];

        let obj = {
          ...tab,
          template: template,
          documents: documentListCheckNoNChecked(tab?.role, true).filter(Boolean)
        };
        sendData.push(obj);
      });

      let res = await sendEmailViaTemplate(id, sendData);
      if (res && res?.data?.success && !res?.data?.error) {
        toast.success('Email sent');
      } else {
        toast.error(res?.data?.error?.message || error);
      }
    } catch (error) {
      toast.error(error);
    } finally {
    }
  };

  // payload = [
  //   {
  //     role: '',
  //     name:'',
  //     uniqueId:''
  //     templateId: '',
  //     documentList: ''
  //   }
  // ];

  return (
    <div className={styles.container}>
      <ParticipantTabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />

      <ParticipantSummaryCard participant={activeTab} />

      <MessageEditor
        activeTab={activeTab}
        templates={templates}
        setTemplate={setTemplate}
        setTemplates={setTemplates}
      />

      <DocumentSelectionPanel documents={documents} />

      <ActionFooter action={sendNotifications} back={back} />
    </div>
  );
}
