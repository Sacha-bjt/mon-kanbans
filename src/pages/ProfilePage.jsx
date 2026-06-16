// src/pages/ProfilePage.jsx
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import Navbar from '../components/Navbar';

export default function ProfilePage({ session }) {
    const user = session.user;

    // --- États : infos générales ---
    const [fullName, setFullName] = useState(user.user_metadata?.full_name || '');
    const [infoMsg, setInfoMsg] = useState('');
    const [infoErr, setInfoErr] = useState('');

    // --- États : mot de passe ---
    const [newPass, setNewPass] = useState('');
    const [passMsg, setPassMsg] = useState('');
    const [passErr, setPassErr] = useState('');

    // --- États : avatar ---
    const [avatarUrl, setAvatarUrl] = useState(user.user_metadata?.avatar_url || '');
    const [uploading, setUploading] = useState(false);

    // 1. Sauvegarder le nom
    async function handleSaveInfo(e) {
        e.preventDefault();
        setInfoErr(''); setInfoMsg('');
        const { error } = await supabase.auth.updateUser({
            data: { full_name: fullName }
        });
        if (error) setInfoErr(error.message);
        else setInfoMsg('Profil mis à jour !');
    }

    // 2. Changer le mot de passe
    async function handlePasswordChange(e) {
        e.preventDefault();
        setPassErr(''); setPassMsg('');
        const { error } = await supabase.auth.updateUser({
            password: newPass
        });
        if (error) setPassErr(error.message);
        else {
            setPassMsg('Mot de passe mis à jour avec succès !');
            setNewPass('');
        }
    }

    // 3. Uploader un avatar
    async function uploadAvatar(event) {
        try {
            setUploading(true);
            if (!event.target.files || event.target.files.length === 0) {
                throw new Error('Vous devez sélectionner une image pour uploader.');
            }

            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${user.id}/${fileName}`; // On range par ID utilisateur

            // Upload de l'image dans le bucket 'avatars'
            let { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);
            if (uploadError) throw uploadError;

            // Récupération de l'URL publique
            const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
            
            // Mise à jour du profil utilisateur avec cette URL
            await supabase.auth.updateUser({
                data: { avatar_url: data.publicUrl }
            });

            setAvatarUrl(data.publicUrl);
            alert('Avatar mis à jour !');
        } catch (error) {
            alert(error.message);
        } finally {
            setUploading(false);
        }
    }

    return (
        <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
            <Navbar session={session} />
            
            <main style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
                <h1 style={{ marginBottom: '2rem' }}>Mon Profil</h1>

                {/* Section Avatar */}
                <section style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2>Photo de profil</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Avatar" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#E2E8F0' }} />
                        )}
                        <div>
                            <label style={{ cursor: 'pointer', background: '#1A8C82', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px' }}>
                                {uploading ? 'Chargement...' : 'Changer d\'avatar'}
                                <input type="file" accept="image/*" onChange={uploadAvatar} disabled={uploading} style={{ display: 'none' }} />
                            </label>
                        </div>
                    </div>
                </section>

                {/* Section Infos générales */}
                <section style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2>Informations générales</h2>
                    <p style={{ color: '#64748B' }}>Email : {user.email}</p>
                    <form onSubmit={handleSaveInfo} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Nom complet</label>
                            <input 
                                type="text" 
                                value={fullName} 
                                onChange={(e) => setFullName(e.target.value)}
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #CBD5E1' }}
                            />
                        </div>
                        {infoMsg && <p style={{ color: 'green', margin: 0 }}>{infoMsg}</p>}
                        {infoErr && <p style={{ color: 'red', margin: 0 }}>{infoErr}</p>}
                        <button type="submit" style={{ background: '#1E293B', color: 'white', padding: '0.5rem', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                            Sauvegarder le nom
                        </button>
                    </form>
                </section>

                {/* Section Mot de passe */}
                <section style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2>Changer de mot de passe</h2>
                    <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Nouveau mot de passe</label>
                            <input 
                                type="password" 
                                value={newPass} 
                                onChange={(e) => setNewPass(e.target.value)}
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #CBD5E1' }}
                                required
                            />
                        </div>
                        {passMsg && <p style={{ color: 'green', margin: 0 }}>{passMsg}</p>}
                        {passErr && <p style={{ color: 'red', margin: 0 }}>{passErr}</p>}
                        <button type="submit" style={{ background: '#1E293B', color: 'white', padding: '0.5rem', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                            Mettre à jour le mot de passe
                        </button>
                    </form>
                </section>

            </main>
        </div>
    );
}