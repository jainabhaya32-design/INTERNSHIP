import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export async function downloadResumeAsPDF(element, filename = 'resume.pdf', scale = 2) {
  if (!element) throw new Error('Element not found')

  const rect = element.getBoundingClientRect()
  const canvas = await html2canvas(element, {
    scale,
    useCORS: true,
    backgroundColor: '#ffffff',
    width: rect.width,
    height: rect.height,
    windowWidth: rect.width,
    windowHeight: rect.height,
  })

  const imgData = canvas.toDataURL('image/png')
  // A4 in jsPDF default units (mm) with orientation auto-adjusted by width/height
  const pdf = new jsPDF({ orientation: rect.width > rect.height ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' })

  // Compute image size to fit A4 page while maintaining aspect ratio
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  const imgWidth = pageWidth
  const imgHeight = (canvas.height * imgWidth) / canvas.width

  let y = 0
  let remaining = imgHeight

  // Add pages if content exceeds one page
  while (remaining > 0) {
    pdf.addImage(imgData, 'PNG', 0, y ? 0 : 0, imgWidth, imgHeight)
    remaining -= pageHeight
    if (remaining > 0) pdf.addPage()
  }

  pdf.save(filename)
}
