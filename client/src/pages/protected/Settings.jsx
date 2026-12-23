import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Button, Card, Input, Select, Modal, Badge, Skeleton } from '../../components/ui';

export default function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [themePreference, setThemePreference] = useState(user?.themePreference || 'dark');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/credits/transactions?limit=15')
      .then((res) => {
        if (active) setTransactions(res.data?.data?.transactions || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setTxLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    setError('');
    try {
      await api.patch('/users/profile', { name, themePreference });
      await refreshUser();
      setSaveMsg('Profile preferences saved.');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE' || deleting) return;
    setDeleting(true);
    try {
      await api.delete('/users/account', { data: { confirmation: 'DELETE' } });
      await logout();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to delete account.');
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-display font-bold">Profile & Settings</h1>

      <Card className="space-y-4">
        <h2 className="text-lg font-display font-semibold">Profile Information</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email (Google)" value={user?.email || ''} disabled />
          </div>
          <Select
            label="Theme Preference"
            value={themePreference}
            onChange={(e) => setThemePreference(e.target.value)}
            options={[
              { value: 'dark', label: 'Dark (Default)' },
              { value: 'light', label: 'Light' },
            ]}
          />
          {saveMsg && <p className="text-xs text-success">{saveMsg}</p>}
          {error && <p className="text-xs text-error">{error}</p>}
          <Button type="submit" isLoading={saving} size="sm">
            Save Changes
          </Button>
        </form>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold">Credit Transaction History</h2>
          <Badge variant="purple">{user?.credits ?? 0} Available</Badge>
        </div>
        {txLoading ? (
          <Skeleton className="h-24" />
        ) : transactions.length === 0 ? (
          <p className="text-xs text-secondary-text">No credit transactions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-text">
                <tr>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Balance After</th>
                  <th className="py-2">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="py-2 pr-4 font-medium">{tx.type}</td>
                    <td className="py-2 pr-4 tabular-nums">{tx.amount > 0 ? `+${tx.amount}` : tx.amount}</td>
                    <td className="py-2 pr-4 tabular-nums">{tx.balanceAfter}</td>
                    <td className="py-2 text-secondary-text">{tx.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="border-error/30 space-y-3">
        <h2 className="text-lg font-display font-semibold text-error">Danger Zone</h2>
        <p className="text-xs text-secondary-text">
          Deleting your account permanently removes your uploaded and processed images from Cloudinary and disables your account.
        </p>
        <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
          Delete Account
        </Button>
      </Card>

      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Account"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              size="sm"
              disabled={confirmText !== 'DELETE'}
              isLoading={deleting}
              onClick={handleDeleteAccount}
            >
              Permanently Delete
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p>Type <strong>DELETE</strong> to confirm irreversible account deletion.</p>
          <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" />
        </div>
      </Modal>
    </div>
  );
}
