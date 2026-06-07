'use client';

import { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api';

interface PanelUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

const emptyForm = {
  email: '',
  password: '',
  fullName: '',
  role: 'admin',
  isActive: true,
};

export default function UsersPage() {
  const [users, setUsers] = useState<PanelUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<PanelUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchUsers = () => {
    fetch(`${API_BASE}/users`, { headers })
      .then((res) => res.json())
      .then((data) => {
        setUsers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openNew = () => {
    setEditUser(null);
    setForm(emptyForm);
    setError('');
    setShowForm(true);
  };

  const openEdit = (user: PanelUser) => {
    setEditUser(user);
    setForm({
      email: user.email,
      password: '',
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
    });
    setError('');
    setShowForm(true);
  };

  const save = async () => {
    setError('');
    if (!form.email.trim() || !form.fullName.trim()) {
      setError('E-posta ve ad soyad zorunludur');
      return;
    }
    if (!editUser && !form.password.trim()) {
      setError('Yeni kullanıcı için şifre zorunludur');
      return;
    }

    try {
      const body: Record<string, unknown> = {
        email: form.email.trim(),
        fullName: form.fullName.trim(),
        role: form.role,
        isActive: form.isActive,
      };
      if (form.password.trim()) body.password = form.password;

      const res = await fetch(
        editUser ? `${API_BASE}/users/${editUser.id}` : `${API_BASE}/users`,
        {
          method: editUser ? 'PATCH' : 'POST',
          headers,
          body: JSON.stringify(body),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Kayıt başarısız');
        return;
      }

      setShowForm(false);
      fetchUsers();
    } catch {
      setError('Sunucuya bağlanılamadı');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) return;
    const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE', headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(data.message || 'Silinemedi');
      return;
    }
    fetchUsers();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kullanıcılar</h1>
          <p className="text-gray-500 mt-1">Panele giriş yapacak kullanıcıları yönetin</p>
        </div>
        <button
          onClick={openNew}
          className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors"
        >
          Yeni Kullanıcı
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th className="text-left px-5 py-3">Ad Soyad</th>
              <th className="text-left px-5 py-3">E-posta</th>
              <th className="text-left px-5 py-3">Rol</th>
              <th className="text-left px-5 py-3">Durum</th>
              <th className="text-right px-5 py-3">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-400">
                  Henüz kullanıcı yok
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="border-t border-gray-100">
                  <td className="px-5 py-4 font-medium text-gray-900">{user.fullName}</td>
                  <td className="px-5 py-4 text-gray-600">{user.email}</td>
                  <td className="px-5 py-4 text-gray-600 capitalize">{user.role}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {user.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEdit(user)}
                      className="text-blue-600 hover:underline"
                    >
                      Düzenle
                    </button>
                    <button
                      onClick={() => remove(user.id)}
                      className="text-red-500 hover:underline"
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              {editUser ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}
            </h2>

            {error && (
              <div className="mb-4 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#35B5AA]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#35B5AA]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Şifre {editUser && <span className="text-gray-400 font-normal">(boş bırak = değişmez)</span>}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#35B5AA]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none bg-white focus:ring-2 focus:ring-[#35B5AA]"
                  >
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Aktif</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700"
              >
                İptal
              </button>
              <button
                onClick={save}
                className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90]"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
