'use client';

import React from 'react';
import { Box, Avatar, Typography, Paper, Chip, styled } from '@mui/material';
import AddBoxIcon from '@mui/icons-material/AddBox';
import IndeterminateCheckBoxIcon from '@mui/icons-material/IndeterminateCheckBox';
import { SimpleTreeView, TreeItem, treeItemClasses } from '@mui/x-tree-view';
import Link from 'next/link';


const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
  [`& .${treeItemClasses.content}`]: {
    padding: theme.spacing(0.5, 1),
    margin: theme.spacing(0.2, 0)
  },
  [`& .${treeItemClasses.iconContainer}`]: {
    '& .close': {
      opacity: 0.3
    }
  },
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: 15,
    paddingLeft: 18,
    borderLeft: `1px dashed #ccc`
  }
}));

const MuiTreeMapFlow = ({ tree = [], loggedId, loggerUser }) => {
  /**
   * Render a single node recursively
   */

  const renderNode = (node) => {
    if (!node) return null;

    const user = node?.user || {};

    const nodeId = node?._id?.toString();

    const isLoggedInUser = nodeId === loggedId?.toString();

    

    return (
      <CustomTreeItem
        key={nodeId}
        itemId={nodeId}
        label={
          <Paper
            elevation={0}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              padding: '10px 14px',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              minWidth: 280,
              maxWidth: { xs: '100%', sm: '100%', md: '600px' },
              // backgroundColor: '#fff',
              backgroundColor: isLoggedInUser ? '#cceaff' : '#fff',
              my: 0.5,

              '&:hover': {
                backgroundColor: '#f8f9fa'
              }
            }}>
            <Avatar
              src={user?.avatar?.url || undefined}
              alt={`${user?.firstName || ''} ${user?.lastName || ''}`}
              sx={{
                width: 40,
                height: 40,
                fontSize: 16
              }}>
              {user?.firstName?.charAt(0)?.toUpperCase() || '?'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {loggerUser === 'OWNER' ? (
                <Link
                  href={isLoggedInUser ? '/profile' : `/partner/${nodeId}/details`}
                  style={{ display: 'flex', flexDirection: 'row', gap: '3px' }}>
                  <Typography
                    variant="body1"
                    fontWeight={600}
                    fontSize={'16px'}
                    noWrap
                    color={'primary'}>
                    {user?.firstName || ''} {user?.lastName || ''}
                  </Typography>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 50 50"
                    style={{ color: '#1A83CB' }}>
                    <path d="M0 0h50v50H0z" fill="none" />
                    <path
                      fill="currentColor"
                      d="m38.288 10.297l1.414 1.415l-14.99 14.99l-1.414-1.414z"
                    />
                    <path
                      fill="currentColor"
                      d="M40 20h-2v-8h-8v-2h10zm-5 18H15c-1.7 0-3-1.3-3-3V15c0-1.7 1.3-3 3-3h11v2H15c-.6 0-1 .4-1 1v20c0 .6.4 1 1 1h20c.6 0 1-.4 1-1V24h2v11c0 1.7-1.3 3-3 3"
                    />
                  </svg>
                </Link>
              ) : (
                <Typography
                  variant="body1"
                  fontWeight={600}
                  fontSize={'16px'}
                  noWrap
                  color={'primary'}>
                  {user?.firstName || ''} {user?.lastName || ''}
                </Typography>
              )}

              <Typography variant="body2" color="text.secondary" noWrap mb={1} fontSize={'14px'}>
                {user?.email || '-'}
              </Typography>

              {node?.role && (
                <Chip
                  label={node.role}
                  size="small"
                  color={node.role === 'OWNER' ? 'warning' : isLoggedInUser ? 'primary' : 'info'}
                  sx={{
                    mt: 0.5,
                    height: 22,
                    fontSize: 11
                  }}
                />
              )}
            </Box>
          </Paper>
        }>
        {node?.children?.map((child) => renderNode(child))}
      </CustomTreeItem>
    );
  };

  /**
   * If buildHierarchyTree returns:
   *
   * {
   *   _id: "...",
   *   role: "Owner",
   *   children: [...]
   * }
   *
   * convert it to an array for TreeView.
   */
  const nodes = Array.isArray(tree) ? tree : [tree];

  if (!tree || !nodes.length) {
    return (
      <Box
        sx={{
          py: 5,
          textAlign: 'center'
        }}>
        <Typography color="text.secondary">No company hierarchy found</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: { xs: '100%', sm: '100%', md: '600px' },
        overflowX: 'auto',
        overflowY: 'auto',
        p: 4
      }}>
      <SimpleTreeView
        // defaultExpandedItems={['grid']}
        slots={{
          expandIcon: AddBoxIcon,
          collapseIcon: IndeterminateCheckBoxIcon
        }}

        defaultExpandedItems={nodes.map((node) => node?._id?.toString())}
        sx={{
          minWidth: 350,

          '& .MuiTreeItem-content': {
            padding: 0,
            borderRadius: 1
          },

          '& .MuiTreeItem-group': {
            marginLeft: 5,
            paddingLeft: '25px',
            borderLeft: '1px dashed',
            borderColor: 'divider'
          }
        }}>
        {nodes.map((node) => renderNode(node))}
      </SimpleTreeView>
    </Box>
  );
};

export default MuiTreeMapFlow;
