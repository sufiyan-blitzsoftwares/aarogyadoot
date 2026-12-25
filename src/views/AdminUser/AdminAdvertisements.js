import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  CAlert,
  CButton,
  CCol,
  CFormInput,
  CFormSwitch,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilPlus, cilTrash, cilWarning } from '@coreui/icons'

const emptyForm = {
  advertisement_id: '',
  title: '',
  category: '',
  sort_order: 0,
  is_active: 1,
  image: null,
}

const AdminAdvertisements = ({
  section = 'advertisement',
  heading = 'Advertisement Images',
  addButtonText = 'Add Advertisement',
  emptyText = 'No advertisement images added yet.',
  titlePlaceholder = 'Advertisement title',
  showCategory = false,
}) => {
  const apiUrl = `${import.meta.env.VITE_API_URL}advertisements.php`
  const [ads, setAds] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const activeCount = useMemo(
    () => ads.filter((ad) => Number(ad.is_active) === 1).length,
    [ads],
  )

  const loadAds = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get(apiUrl, { params: { action: 'list', admin: 1, section } })
      setAds(response.data.ads || [])
      setError('')
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load images.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAds()
  }, [section])

  const openAddModal = () => {
    setFormMode('add')
    setForm({ ...emptyForm, sort_order: ads.length + 1 })
    setModalVisible(true)
    setError('')
    setMessage('')
  }

  const openEditModal = (ad) => {
    setFormMode('edit')
    setForm({
      advertisement_id: ad.advertisement_id,
      title: ad.title || '',
      category: ad.category || '',
      sort_order: ad.sort_order || 0,
      is_active: Number(ad.is_active) === 1 ? 1 : 0,
      image: null,
    })
    setModalVisible(true)
    setError('')
    setMessage('')
  }

  const handleSave = async () => {
    if (formMode === 'add' && !form.image) {
      setError('Please select an image.')
      return
    }

    const payload = new FormData()
    payload.append('action', formMode === 'add' ? 'add' : 'update')
    payload.append('section', section)
    payload.append('title', form.title || 'Advertisement')
    payload.append('category', form.category || '')
    payload.append('sort_order', form.sort_order || 0)
    payload.append('is_active', form.is_active ? 1 : 0)

    if (form.advertisement_id) {
      payload.append('advertisement_id', form.advertisement_id)
    }

    if (form.image) {
      payload.append('image', form.image)
    }

    try {
      setIsSaving(true)
      const response = await axios.post(apiUrl, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setMessage(response.data.message || 'Image saved successfully.')
      setModalVisible(false)
      await loadAds()
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save image.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (ad) => {
    const confirmed = window.confirm(`Delete "${ad.title || 'this image'}"?`)
    if (!confirmed) return

    try {
      const payload = new FormData()
      payload.append('action', 'delete')
      payload.append('section', section)
      payload.append('advertisement_id', ad.advertisement_id)
      const response = await axios.post(apiUrl, payload)
      setMessage(response.data.message || 'Image deleted successfully.')
      await loadAds()
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete image.')
    }
  }

  return (
    <>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}

      <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
        <div>
          <h3 className="mb-1">{heading}</h3>
          <div className="text-body-secondary">Active images: {activeCount}/10</div>
        </div>
        <CButton color="primary" onClick={openAddModal} disabled={activeCount >= 10}>
          <CIcon icon={cilPlus} /> {addButtonText}
        </CButton>
      </div>

      {isLoading ? (
        <div className="d-flex justify-content-center py-5">
          <CSpinner />
        </div>
      ) : ads.length > 0 ? (
        <CRow xs={{ gutter: 4 }}>
          {ads.map((ad) => (
            <CCol xs={12} md={6} xl={4} key={ad.advertisement_id}>
              <div className="card h-100 shadow-sm">
                <img
                  src={ad.image_url}
                  alt={ad.title || 'Image'}
                  className="card-img-top"
                  style={{ height: 180, objectFit: 'cover' }}
                />
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h5 className="card-title mb-1">{ad.title || 'Image'}</h5>
                      {showCategory && ad.category && (
                        <div className="text-body-secondary small">{ad.category}</div>
                      )}
                      <div className="text-body-secondary small">Order: {ad.sort_order}</div>
                    </div>
                    <span className={`badge ${Number(ad.is_active) === 1 ? 'bg-success' : 'bg-secondary'}`}>
                      {Number(ad.is_active) === 1 ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    <CButton color="warning" size="sm" onClick={() => openEditModal(ad)}>
                      <CIcon icon={cilPencil} /> Replace/Edit
                    </CButton>
                    <CButton color="danger" size="sm" onClick={() => handleDelete(ad)}>
                      <CIcon icon={cilTrash} /> Remove
                    </CButton>
                  </div>
                </div>
              </div>
            </CCol>
          ))}
        </CRow>
      ) : (
        <CAlert color="warning">
          <CIcon icon={cilWarning} /> {emptyText}
        </CAlert>
      )}

      <CModal visible={modalVisible} onClose={() => setModalVisible(false)} backdrop="static">
        <CModalHeader>
          <CModalTitle>{formMode === 'add' ? addButtonText : 'Replace/Edit Image'}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="d-grid gap-3">
            <CFormInput
              label="Title"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder={titlePlaceholder}
            />
            {showCategory && (
              <CFormInput
                label="Category"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Health Camp, Community, Partnership..."
              />
            )}
            <CFormInput
              label="Display Order"
              type="number"
              min="0"
              value={form.sort_order}
              onChange={(e) => setForm((prev) => ({ ...prev, sort_order: e.target.value }))}
            />
            <CFormSwitch
              label="Show on landing page"
              checked={Number(form.is_active) === 1}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, is_active: e.target.checked ? 1 : 0 }))
              }
            />
            <CFormInput
              label={formMode === 'add' ? 'Image' : 'New Image'}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) =>
                setForm((prev) => ({ ...prev, image: e.target.files?.[0] || null }))
              }
            />
            <div className="d-flex justify-content-end gap-2">
              <CButton color="light" onClick={() => setModalVisible(false)}>
                Cancel
              </CButton>
              <CButton color="primary" onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save'}
              </CButton>
            </div>
          </div>
        </CModalBody>
      </CModal>
    </>
  )
}

export default AdminAdvertisements
