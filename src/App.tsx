import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom'
import {
  AppBar, Toolbar, Typography, Container, Box, Stack, Button, Grid,
  Card, CardContent, TextField, Chip, Divider
} from '@mui/material'
import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'

// ------------------ Types -------------------
type Social = { label: string; url: string }
type Hero = { name: string; title: string; tagline: string; profileImage?: string }
type About = { bio: string; email: string; phone: string; location: string; socials: Social[] }
type Service = { title: string; description: string }
type Work = { title: string; image?: string; description: string }
type Testimonial = { quote: string; author?: string }
type Blog = { title: string; summary?: string }
type Contact = { message: string; email: string; phone: string }

export type Portfolio = {
  id?: number
  template: 'A' | 'B'
  role: string
  hero: Hero
  about: About
  skills: string[]
  services: Service[]
  portfolio: Work[]
  testimonials: Testimonial[]
  blog?: Blog
  contact: Contact
}

// ------------------ API -------------------
const api = axios.create({ baseURL: '/api' })

// ------------------ Main App -------------------
export default function App() {
  return (
    <BrowserRouter>
      <AppBar position="static" sx={{ bgcolor: "primary.main" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Portfolio Generator</Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 3 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateOrEdit />} />
          <Route path="/edit/:id" element={<CreateOrEdit />} />
          <Route path="/portfolio/:id" element={<PortfolioPage />} />
        </Routes>
      </Container>
    </BrowserRouter>
  )
}

// ------------------ Home (List Page) -------------------
function Home() {
  const [items, setItems] = useState<Portfolio[]>([])
  const [skillFilter, setSkillFilter] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  const load = async () => {
    const { data } = await api.get<Portfolio[]>('/portfolios')
    setItems(data)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return items.filter(p => {
      const bySkill = !skillFilter || p.skills.some(s => s.toLowerCase().includes(skillFilter.toLowerCase()))
      const byRole = !roleFilter || p.role.toLowerCase().includes(roleFilter.toLowerCase())
      return bySkill && byRole
    })
  }, [items, skillFilter, roleFilter])

  const nav = useNavigate()
  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
        <TextField label="Filter by skill" value={skillFilter} onChange={e => setSkillFilter(e.target.value)} />
        <TextField label="Filter by role" value={roleFilter} onChange={e => setRoleFilter(e.target.value)} />
        <Box flex={1} />
        <Button variant="contained" onClick={() => nav('/create')}>Create Profile</Button>
      </Stack>

      <Grid container spacing={3}>
        {filtered.map(p => (
          <Grid item key={p.id} xs={12} sm={6} md={4}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: 3,
                transition: "0.3s",
                "&:hover": { boxShadow: 8, transform: "translateY(-6px)" }
              }}
            >
              {p.hero?.profileImage && (
                <Box
                  component="img"
                  src={p.hero.profileImage}
                  alt={p.hero.name}
                  sx={{
                    width: "100%",
                    height: 180,
                    objectFit: "cover",
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12
                  }}
                />
              )}
              <CardContent>
                <Typography variant="h6" fontWeight={600}>{p.hero.name}</Typography>
                <Typography variant="subtitle2" color="text.secondary">{p.role}</Typography>
                <Typography variant="body2" sx={{ my: 1 }}>{p.about.bio}</Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                  {p.skills.slice(0, 6).map(s => <Chip key={s} size="small" label={s} color="secondary" />)}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                  <Button size="small" onClick={() => nav(`/portfolio/${p.id}`)}>View</Button>
                  <Button size="small" onClick={() => nav(`/edit/${p.id}`)}>Edit</Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

// ------------------ Create or Edit -------------------
function CreateOrEdit() {
  const { id } = useParams()
  const editing = !!id
  const [form, setForm] = useState<Portfolio>({
    template: 'A',
    role: 'Full-Stack Developer',
    hero: { name: '', title: '', tagline: '' },
    about: { bio: '', email: '', phone: '', location: '', socials: [] },
    skills: [],
    services: [{ title: '', description: '' }, { title: '', description: '' }, { title: '', description: '' }],
    portfolio: [{ title: '', description: '' }, { title: '', description: '' }, { title: '', description: '' }],
    testimonials: [],
    blog: { title: '', summary: '' },
    contact: { message: '', email: '', phone: '' }
  })

  useEffect(() => {
    const load = async () => {
      if (editing) {
        const { data } = await api.get<Portfolio>(`/portfolios/${id}`)
        setForm(data)
      }
    }
    load()
  }, [id, editing])

  const nav = useNavigate()

  const save = async () => {
    if (editing) {
      await api.put(`/portfolios/${id}`, form)
    } else {
      await api.post('/portfolios', form)
    }
    nav('/')
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h5">{editing ? 'Edit Profile' : 'Create Profile'}</Typography>
      <Stack direction="row" spacing={2}>
        <Button variant={form.template === 'A' ? 'contained' : 'outlined'} onClick={() => setForm({ ...form, template: 'A' })}>Template A</Button>
        <Button variant={form.template === 'B' ? 'contained' : 'outlined'} onClick={() => setForm({ ...form, template: 'B' })}>Template B</Button>
      </Stack>

      {/* Basic Inputs */}
      <TextField label="Name" value={form.hero.name} onChange={e => setForm({ ...form, hero: { ...form.hero, name: e.target.value } })} />
      <TextField label="Title" value={form.hero.title} onChange={e => setForm({ ...form, hero: { ...form.hero, title: e.target.value } })} />
      <TextField label="Tagline" value={form.hero.tagline} onChange={e => setForm({ ...form, hero: { ...form.hero, tagline: e.target.value } })} />
      <TextField label="Profile Image URL" value={form.hero.profileImage || ''} onChange={e => setForm({ ...form, hero: { ...form.hero, profileImage: e.target.value } })} />

      <TextField label="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} />
      <TextField label="Bio" multiline minRows={3} value={form.about.bio} onChange={e => setForm({ ...form, about: { ...form.about, bio: e.target.value } })} />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Email" value={form.about.email} onChange={e => setForm({ ...form, about: { ...form.about, email: e.target.value } })} />
        <TextField label="Phone" value={form.about.phone} onChange={e => setForm({ ...form, about: { ...form.about, phone: e.target.value } })} />
        <TextField label="Location" value={form.about.location} onChange={e => setForm({ ...form, about: { ...form.about, location: e.target.value } })} />
      </Stack>

      <TextField label="Skills (comma separated)" value={form.skills.join(', ')} onChange={e => setForm({ ...form, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />

      {/* Services */}
      <Typography variant="subtitle1" mt={1}>Services (3)</Typography>
      {form.services.map((s, idx) => (
        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label={`Service ${idx + 1} Title`} value={s.title} onChange={e => {
            const arr = [...form.services]; arr[idx] = { ...s, title: e.target.value }; setForm({ ...form, services: arr })
          }} />
          <TextField label="Description" value={s.description} onChange={e => {
            const arr = [...form.services]; arr[idx] = { ...s, description: e.target.value }; setForm({ ...form, services: arr })
          }} />
        </Stack>
      ))}

      {/* Portfolio */}
      <Typography variant="subtitle1" mt={1}>Portfolio (3)</Typography>
      {form.portfolio.map((w, idx) => (
        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label={`Project ${idx + 1} Title`} value={w.title} onChange={e => {
            const arr = [...form.portfolio]; arr[idx] = { ...w, title: e.target.value }; setForm({ ...form, portfolio: arr })
          }} />
          <TextField label="Image URL" value={w.image || ''} onChange={e => {
            const arr = [...form.portfolio]; arr[idx] = { ...w, image: e.target.value }; setForm({ ...form, portfolio: arr })
          }} />
          <TextField label="Description" value={w.description} onChange={e => {
            const arr = [...form.portfolio]; arr[idx] = { ...w, description: e.target.value }; setForm({ ...form, portfolio: arr })
          }} />
        </Stack>
      ))}

      {/* Testimonials */}
      <Typography variant="subtitle1" mt={1}>Testimonials</Typography>
      <Button onClick={() => setForm({ ...form, testimonials: [...form.testimonials, { quote: '', author: '' }] })}>Add Testimonial</Button>
      {form.testimonials.map((t, idx) => (
        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Quote" value={t.quote} onChange={e => {
            const arr = [...form.testimonials]; arr[idx] = { ...t, quote: e.target.value }; setForm({ ...form, testimonials: arr })
          }} />
          <TextField label="Author" value={t.author || ''} onChange={e => {
            const arr = [...form.testimonials]; arr[idx] = { ...t, author: e.target.value }; setForm({ ...form, testimonials: arr })
          }} />
        </Stack>
      ))}

      {/* Blog */}
      <Typography variant="subtitle1" mt={1}>Blog</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Title" value={form.blog?.title || ''} onChange={e => setForm({ ...form, blog: { ...(form.blog || { title: '', summary: '' }), title: e.target.value } })} />
        <TextField label="Summary" value={form.blog?.summary || ''} onChange={e => setForm({ ...form, blog: { ...(form.blog || { title: '', summary: '' }), summary: e.target.value } })} />
      </Stack>

      {/* Contact */}
      <Typography variant="subtitle1" mt={1}>Contact</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Message" value={form.contact.message} onChange={e => setForm({ ...form, contact: { ...form.contact, message: e.target.value } })} />
        <TextField label="Email" value={form.contact.email} onChange={e => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })} />
        <TextField label="Phone" value={form.contact.phone} onChange={e => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })} />
      </Stack>

      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <Button onClick={() => history.back()}>Cancel</Button>
        <Button variant="contained" onClick={save}>Save</Button>
      </Stack>
    </Stack>
  )
}

// ------------------ Portfolio Page -------------------
function PortfolioPage() {
  const { id } = useParams()
  const [p, setP] = useState<Portfolio | null>(null)

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<Portfolio>(`/portfolios/${id}`)
      setP(data)
    }
    load()
  }, [id])

  if (!p) return <Typography>Loading...</Typography>
  return p.template === 'A' ? <TemplateA p={p} /> : <TemplateB p={p} />
}

// ------------------ Shared Section -------------------
function Section({ title, children }: { title: string; children: any }) {
  return (
    <Box sx={{ my: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>{title}</Typography>
      <Divider sx={{ mb: 2 }} />
      <Box>{children}</Box>
    </Box>
  )
}

// ------------------ Template A (Professional) -------------------
function TemplateA({ p }: { p: Portfolio }) {
  return (
    <Box>
      <Section title={`${p.hero.name} — ${p.hero.title}`}>
        <Typography color="text.secondary">{p.hero.tagline}</Typography>
      </Section>

      <Section title="About">
        <Typography>{p.about.bio}</Typography>
        <Typography sx={{ mt: 1 }}>
          📧 {p.about.email} • 📱 {p.about.phone} • 📍 {p.about.location}
        </Typography>
      </Section>

      <Section title="Skills">
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {p.skills.map((s) => (
            <Chip key={s} label={s} color="primary" variant="outlined" />
          ))}
        </Stack>
      </Section>

      <Section title="Services">
        <Grid container spacing={2}>
          {p.services.map((s, i) => (
            <Grid key={i} item xs={12} sm={6} md={4}>
              <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                <CardContent>
                  <Typography fontWeight={600}>{s.title}</Typography>
                  <Typography>{s.description}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Section>

      <Section title="Portfolio">
        <Grid container spacing={2}>
          {p.portfolio.map((w, i) => (
            <Grid key={i} item xs={12} sm={6} md={4}>
              <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                {w.image && (
                  <Box
                    component="img"
                    src={w.image}
                    alt={w.title}
                    sx={{ width: "100%", height: 160, objectFit: "cover" }}
                  />
                )}
                <CardContent>
                  <Typography fontWeight={600}>{w.title}</Typography>
                  <Typography>{w.description}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Section>

      {p.testimonials?.length ? (
        <Section title="Testimonials">
          <Stack spacing={2}>
            {p.testimonials.map((t, i) => (
              <Card key={i} sx={{ borderLeft: "4px solid #1976d2", p: 2 }}>
                <Typography variant="body1">“{t.quote}”</Typography>
                <Typography variant="subtitle2" color="text.secondary">— {t.author}</Typography>
              </Card>
            ))}
          </Stack>
        </Section>
      ) : null}

      {p.blog?.title ? (
        <Section title="Blog">
          <Typography fontWeight={600}>{p.blog.title}</Typography>
          <Typography>{p.blog.summary}</Typography>
        </Section>
      ) : null}

      <Section title="Contact">
        <Typography>{p.contact.message}</Typography>
        <Typography>📧 {p.contact.email} • 📱 {p.contact.phone}</Typography>
      </Section>
    </Box>
  )
}

// ------------------ Template B (Creative) -------------------
function TemplateB({ p }: { p: Portfolio }) {
  return (
    <Box>
      {/* Hero Banner */}
      <Box
        sx={{
          background: "linear-gradient(90deg, #ff6a00, #ee0979)",
          color: "white",
          py: 6,
          px: 3,
          borderRadius: 3,
          textAlign: "center",
          mb: 4,
        }}
      >
        {p.hero.profileImage && (
          <Box
            component="img"
            src={p.hero.profileImage}
            alt={p.hero.name}
            sx={{
              width: 140,
              height: 140,
              borderRadius: "50%",
              objectFit: "cover",
              border: "4px solid white",
              boxShadow: 6,
              mb: 2,
            }}
          />
        )}
        <Typography variant="h3" fontWeight={700}>{p.hero.name}</Typography>
        <Typography variant="h5" sx={{ opacity: 0.9 }}>{p.role}</Typography>
        <Typography variant="body1" sx={{ mt: 1 }}>{p.hero.tagline}</Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Section title="Skills">
            <Stack spacing={1}>
              {p.skills.map((s) => (
                <Chip key={s} label={s} color="secondary" sx={{ fontSize: "0.9rem", fontWeight: 600 }} />
              ))}
            </Stack>
          </Section>

          <Section title="Contact">
            <Typography>📧 {p.contact.email}</Typography>
            <Typography>📱 {p.contact.phone}</Typography>
            <Typography>💬 {p.contact.message}</Typography>
          </Section>
        </Grid>

        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Section title="About">
            <Typography>{p.about.bio}</Typography>
          </Section>

          <Section title="Services">
            <Grid container spacing={2}>
              {p.services.map((s, i) => (
                <Grid key={i} item xs={12}>
                  <Card
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      p: 2,
                      borderRadius: 3,
                      boxShadow: 4,
                      "&:hover": { bgcolor: "grey.100" },
                    }}
                  >
                    <CardContent>
                      <Typography fontWeight={700}>{s.title}</Typography>
                      <Typography>{s.description}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Section>

          <Section title="Projects">
            <Grid container spacing={2}>
              {p.portfolio.map((w, i) => (
                <Grid key={i} item xs={12}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      boxShadow: 5,
                      overflow: "hidden",
                      transition: "0.3s",
                      "&:hover": { transform: "scale(1.03)" },
                    }}
                  >
                    {w.image && (
                      <Box
                        component="img"
                        src={w.image}
                        alt={w.title}
                        sx={{ width: "100%", height: 200, objectFit: "cover" }}
                      />
                    )}
                    <CardContent>
                      <Typography variant="h6" fontWeight={600}>{w.title}</Typography>
                      <Typography>{w.description}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Section>

          {p.testimonials?.length ? (
            <Section title="Testimonials">
              <Stack spacing={2}>
                {p.testimonials.map((t, i) => (
                  <Card
                    key={i}
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      background: "linear-gradient(135deg, #667eea, #764ba2)",
                      color: "white",
                    }}
                  >
                    <Typography variant="h6">“{t.quote}”</Typography>
                    <Typography variant="subtitle2" sx={{ mt: 1 }}>— {t.author}</Typography>
                  </Card>
                ))}
              </Stack>
            </Section>
          ) : null}
        </Grid>
      </Grid>
    </Box>
  )
}
