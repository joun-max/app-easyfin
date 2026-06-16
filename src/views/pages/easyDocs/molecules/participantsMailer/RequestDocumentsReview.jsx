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
import { Skeleton, Stack } from '@mui/material';

export default function RequestDocumentsReview({ sections, customerDocumentList, back }) {
  let [tabs, setTabs] = useState([]);
  let [activeTab, setActiveTab] = useState();
  let [documents, setDocuments] = useState([]);
  const [templates, setTemplates] = useState({});
  const [template, setTemplate] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendLoading, setSendLoading] = useState(false);
  const [documentAction, setDocumentAction] = useState('OWEN'); // OWEN,ALL,EMPTY
  const router = useRouter();
  const { id } = router?.query;
  useEffect(() => {
    if (sections) {
      const formattedTabs = sections.map((section) => section.users);
      const checkedUsers = formattedTabs.flat().filter((user) => user.checked);

      documentListCheckNoNChecked(checkedUsers[0]?.role, false, 'OWEN');
      setActiveTab(checkedUsers[0]);
      setTabs(checkedUsers);
    }
  }, [sections]);

  const handleDocumentChange = (index) => {
    setDocuments((prev) =>
      prev.map((doc, i) => (i === index ? { ...doc, checked: !doc.checked } : doc))
    );
  };

  const documentListCheckNoNChecked = (role, type = false, action = 'OWEN') => {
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
            if (findD && findD.role.includes('NOTER') && action !== 'EMPTY') {
              return { name: item?.name };
            }
            if (action === 'ALL') {
              return { name: item?.name, checked: true };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            let category = item?.preset?.type;
            let findD = katlogs
              .find((i) => i.type === category)
              ?.presets.find((pres) => pres?.id === item?.key);
            if (findD && findD.role.includes('NOTER') && action !== 'EMPTY') {
              return { name: item?.name, checked: true };
            } else {
              if (action === 'ALL') {
                return { name: item?.name, checked: true };
              } else {
                return { name: item?.name, checked: false };
              }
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
            if (findD && findD.role.includes('LAWYER') && action !== 'EMPTY') {
              return { name: item?.name };
            }
            if (action === 'ALL') {
              return { name: item?.name, checked: true };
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
            if (findD && findD.role.includes('ARCHITECT') && action !== 'EMPTY') {
              return { name: item?.name };
            }
            if (action === 'ALL') {
              return { name: item?.name, checked: true };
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
            if (findD && findD.role.includes('TAX_EDITOR') && action !== 'EMPTY') {
              return { name: item?.name };
            }
            if (action === 'ALL') {
              return { name: item?.name, checked: true };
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
            if (findD && findD.role.includes('MAKLER') && action !== 'EMPTY') {
              return { name: item?.name };
            }
            if (action === 'ALL') {
              return { name: item?.name, checked: true };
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
            if (action !== 'EMPTY') {
              return { name: item?.name };
            }
          });
        }
        setDocuments(
          flatDoument.flat().map((item) => {
            if (action === 'EMPTY') {
              return { name: item?.name, checked: false };
            }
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

    let roles = tabs.map((item) => item?.role);
    console.log('ROLES', roles);
    try {
      const res = await getSingleMailTemplateViaTypeApi({ type: roles });

      if (res?.success) {
        const fetchedTemplate = res?.data?.templates || '';
        const templateMap = fetchedTemplate.reduce((acc, template) => {
          acc[template.type] = template;
          return acc;
        }, {});

        setTemplates(templateMap);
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
    if (Array.isArray(tabs) && tabs.length > 0) {
      getMailTemplate();
    }
  }, [tabs]);

  useEffect(() => {
    if (activeTab) {
      documentListCheckNoNChecked(activeTab?.role, false, documentAction);
    }
  }, [documentAction]);

  const sendNotifications = async () => {
    try {
      setSendLoading(true);
      let sendData = [];

      tabs.map((tab) => {
        let template = templates[tab?.role];

        let obj = {
          ...tab,
          template: template,
          documents: documentListCheckNoNChecked(tab?.role, true, documentAction).filter(Boolean)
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
      setSendLoading(false);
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

  if (loading) {
    return (
      <div className={styles.container}>
        <Stack direction={'row'} gap={3}>
          <Skeleton animation="wave" width={'100px'} height={'60px'} />
          <Skeleton animation="wave" width={'100px'} height={'60px'} />
          <Skeleton animation="wave" width={'100px'} height={'60px'} />
        </Stack>
        <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
          <Skeleton animation="wave" width={'100px'} height={'60px'} />
          <Stack direction={'row'} justifyContent={'flex-end'} gap={2} alignItems={'center'}>
            <Skeleton animation="wave" width={'100px'} height={'60px'} />
            <Skeleton animation="wave" width={'100px'} height={'60px'} />
            <Skeleton animation="wave" width={'100px'} height={'60px'} />
            <Skeleton animation="wave" width={'100px'} height={'60px'} />
          </Stack>
        </Stack>
        <Skeleton animation="wave" width={'100%'} height={'200px'} sx={{ transform: 'unset' }} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
        <Skeleton animation="wave" width={'100%'} height={'40px'} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ParticipantTabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />

      <ParticipantSummaryCard participant={activeTab} appId={id} />

      <MessageEditor
        activeTab={activeTab}
        templates={templates}
        setTemplate={setTemplate}
        setTemplates={setTemplates}
      />

      <DocumentSelectionPanel
        documents={documents}
        setAction={setDocumentAction}
        handleDocumentChange={handleDocumentChange}
      />

      <ActionFooter action={sendNotifications} back={back} tabs={tabs} loading={sendLoading} />
    </div>
  );
}
