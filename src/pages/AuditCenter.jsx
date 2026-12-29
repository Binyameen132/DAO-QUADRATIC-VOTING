import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { verificationService } from '../services/verificationService';

export default function AuditCenter() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await verificationService.listAuditLogs();
      setLogs(data);
    } catch {
      setError('Unable to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <DashboardLayout
      title="Audit Center"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Audit Center' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div className="card-header">
            <div>
              <h2 className="card-title">Governance Audit Timeline</h2>
              <p className="card-subtitle">Read-only event log enforced by PostgreSQL RLS</p>
            </div>
            <Badge variant="neutral">Read-Only</Badge>
          </div>

          {error ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</span>
              <Button variant="secondary" size="sm" onClick={loadLogs}>Try again</Button>
            </div>
          ) : loading ? (
            <Skeleton height="180px" />
          ) : logs.length === 0 ? (
            <EmptyState
              icon={<Icons.Audit width={32} height={32} />}
              title="No audit events yet"
              description="Governance actions such as submitted votes will appear here automatically."
            />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Metadata</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td data-label="Action"><Badge variant="purple">{log.action}</Badge></td>
                      <td data-label="Entity" className="mono">{log.entity_type}</td>
                      <td data-label="Metadata" className="mono" style={{ fontSize: 'var(--text-xs)' }}>
                        {JSON.stringify(log.metadata)}
                      </td>
                      <td data-label="Timestamp" className="tabular">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
