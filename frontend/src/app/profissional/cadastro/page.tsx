'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authAPI } from '@/lib/api';
import Cookies from 'js-cookie';

const SPECIALTIES = ['Relaxamento','Terapêutica','Shiatsu','Hot Stone','Drenagem','Esportiva','Gestante','Ayurvédica','Reflexologia'];

export default function CadastroProfissionalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name:'', surname:'', email:'', password:'', phone:'',
    cpf:'', city:'', state:'', experience_years:'',
    home_service: false, specialty:'Relaxamento', certifications:'', bio:'',
  });

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  function validateStep1() {
    if (!form.name.trim()) { toast.error('Nome obrigatório'); return false; }
    if (!form.surname.trim()) { toast.error('Sobrenome obrigatório'); return false; }
    if (!form.email.includes('@')) { toast.error('E-mail inválido'); return false; }
    if (form.password.length < 8) { toast.error('Senha: mínimo 8 caracteres'); return false; }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password)) {
      toast.error('Senha deve ter maiúsculas, minúsculas e números'); return false;
    }
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.cpf.trim()) { toast.error('CPF obrigatório'); return; }
    if (!form.city.trim()) { toast.error('Cidade obrigatória'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register({
        name: form.name, surname: form.surname,
        email: form.email, password: form.password,
        phone: form.phone, role: 'professional',
      });
      const { accessToken, refreshToken } = res.data;
      Cookies.set('accessToken', accessToken, { expires: 7, secure: true, sameSite: 'lax' });
      Cookies.set('refreshToken', refreshToken, { expires: 30, secure: true, sameSite: 'lax' });
      toast.success('Cadastro enviado! Aguarde a aprovação em até 48h. 📋');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || err?.response?.data?.errors?.[0]?.msg || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--cream)' }}>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-3xl font-light" style={{ color: 'var(--brown)' }}>
            Serenus<span style={{ color: 'var(--sage)' }}>.</span>
          </Link>
          <p className="mt-2 text-sm" style={{ color: 'var(--brown2)' }}>Cadastro de massoterapeuta</p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {[1,2].map(s => (
            <div key={s} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all"
                style={{
                  background: step >= s ? 'var(--brown)' : 'var(--cream3)',
                  color: step >= s ? 'white' : 'var(--brown3)',
                }}>
                {step > s ? '✓' : s}
              </div>
              {s < 2 && <div className="w-12 h-0.5" style={{ background: step > s ? 'var(--brown)' : 'var(--cream3)' }} />}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs mb-6" style={{ color: 'var(--brown3)' }}>
          <span>Dados pessoais</span>
          <span>Dados profissionais</span>
        </div>

        <div className="card p-8">
          <form onSubmit={step === 1 ? (e) => { e.preventDefault(); if(validateStep1()) setStep(2); } : handleSubmit}>

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-light mb-4" style={{ color: 'var(--brown)' }}>Dados pessoais</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Nome *</label>
                    <input className="form-input" placeholder="Nome" value={form.name} onChange={e=>set('name',e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Sobrenome *</label>
                    <input className="form-input" placeholder="Sobrenome" value={form.surname} onChange={e=>set('surname',e.target.value)} required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>E-mail *</label>
                  <input className="form-input" type="email" placeholder="seu@email.com" value={form.email} onChange={e=>set('email',e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Senha *</label>
                    <input className="form-input" type="password" placeholder="Mín. 8 caracteres" value={form.password} onChange={e=>set('password',e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Telefone</label>
                    <input className="form-input" placeholder="(XX) XXXXX-XXXX" value={form.phone} onChange={e=>set('phone',e.target.value)} />
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full justify-center flex py-3 mt-2">
                  Continuar →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-light mb-4" style={{ color: 'var(--brown)' }}>Dados profissionais</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>CPF *</label>
                    <input className="form-input" placeholder="000.000.000-00" value={form.cpf} onChange={e=>set('cpf',e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Anos de experiência</label>
                    <input className="form-input" type="number" min="0" placeholder="Ex: 5" value={form.experience_years} onChange={e=>set('experience_years',e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Cidade *</label>
                    <input className="form-input" placeholder="Ex: Natal" value={form.city} onChange={e=>set('city',e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Estado</label>
                    <input className="form-input" placeholder="Ex: RN" maxLength={2} value={form.state} onChange={e=>set('state',e.target.value.toUpperCase())} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Especialidade principal</label>
                  <select className="form-input" value={form.specialty} onChange={e=>set('specialty',e.target.value)}>
                    {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Formação / Certificações</label>
                  <input className="form-input" placeholder="Ex: Graduação em Fisioterapia — UFC 2018" value={form.certifications} onChange={e=>set('certifications',e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown)' }}>Bio (apresentação)</label>
                  <textarea className="form-input" rows={3} placeholder="Conte sobre sua experiência e especialidades..." value={form.bio} onChange={e=>set('bio',e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="home" checked={form.home_service} onChange={e=>set('home_service',e.target.checked)} className="w-4 h-4" />
                  <label htmlFor="home" className="text-sm" style={{ color: 'var(--brown)' }}>Atendo a domicílio</label>
                </div>
                <div className="p-3 rounded-lg text-xs" style={{ background: 'var(--sage4)', color: 'var(--sage)' }}>
                  ⚠️ Seu perfil passará por análise em até 48h. Você receberá um e-mail com o resultado.
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-outline flex-1 justify-center flex py-3">
                    ← Voltar
                  </button>
                  <button type="submit" disabled={loading} className="btn-sage flex-1 justify-center flex py-3">
                    {loading ? '⏳ Enviando...' : 'Enviar cadastro'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-5 pt-4 border-t text-center text-sm" style={{ borderColor: 'var(--cream3)', color: 'var(--brown2)' }}>
            Já tem conta? <Link href="/login" className="font-medium" style={{ color: 'var(--sage)' }}>Entrar</Link>
            {' · '}
            <Link href="/register" className="font-medium" style={{ color: 'var(--sage)' }}>Sou cliente</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
